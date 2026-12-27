#!/usr/bin/env node
// Turns the task icons into Android drawables for the home screen widget, which can't use
// React components. Run it after changing src/ui/taskIcons.ts:
//
//     node scripts/make-widget-icons.mjs

import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const icons = new URL('node_modules/lucide-react-native/dist/esm/icons/', root);
const module = new URL('modules/widget/android/src/main/', root);
const read = (url) => readFileSync(url, 'utf8');

/** The shapes of a Lucide icon. Read as text, because importing it needs React Native. */
function shapesOf(file) {
  const text = read(new URL(`${file}.mjs`, icons));
  // Lucide keeps an icon's old name as a pointer to its new one.
  const renamed = text.match(/export \{ default \} from '\.\/([\w-]+)\.mjs'/);
  if (renamed) return shapesOf(renamed[1]);
  const [, data] = text.match(/const __iconData = (\{[\s\S]*?\n\});/);
  return new Function(`return ${data}`)().node;
}

/** Android drawables only have paths. */
function toPath([kind, shape]) {
  const n = (name) => Number(shape[name] ?? 0);
  switch (kind) {
    case 'path':
      return shape.d;
    case 'line':
      return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
    case 'circle': {
      const r = n('r');
      return `M${n('cx') - r} ${n('cy')}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
    }
    case 'rect': {
      const r = n('rx') || n('ry');
      const [w, h] = [n('width') - 2 * r, n('height') - 2 * r];
      const corner = (x, y) => `a${r} ${r} 0 0 1 ${x} ${y}`;
      return `M${n('x') + r} ${n('y')}h${w}${corner(r, r)}v${h}${corner(-r, r)}h${-w}${corner(-r, -r)}v${-h}${corner(r, -r)}z`;
    }
    default:
      throw new Error(`No rule for <${kind}>`);
  }
}

const drawable = (shapes) => `<!-- Lucide, ISC licence. Made by scripts/make-widget-icons.mjs. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
  android:width="24dp"
  android:height="24dp"
  android:viewportWidth="24"
  android:viewportHeight="24">
${shapes
  .map(
    (shape) => `  <path
    android:pathData="${toPath(shape)}"
    android:strokeColor="@color/widget_block_ink"
    android:strokeLineCap="round"
    android:strokeLineJoin="round"
    android:strokeWidth="2.2" />`,
  )
  .join('\n')}
</vector>
`;

const source = read(new URL('src/ui/taskIcons.ts', root));
const files = new Map(
  [...source.matchAll(/import (\w+) from 'lucide-react-native\/icons\/([\w-]+)'/g)].map(
    ([, component, file]) => [component, file],
  ),
);
const names = [...source.matchAll(/^ {2}(\w+): (\w+),$/gm)];
for (const [, name, component] of names) {
  const xml = drawable(shapesOf(files.get(component)));
  writeFileSync(new URL(`res/drawable/ic_task_${name}.xml`, module), xml);
}

const cases = names.filter(([, name]) => name !== 'circle');
writeFileSync(
  new URL('java/daystrip/widget/TaskIcon.kt', module),
  `package daystrip.widget

// Made by scripts/make-widget-icons.mjs.
fun taskIcon(name: String): Int = when (name) {
${cases.map(([, name]) => `  "${name}" -> R.drawable.ic_task_${name}`).join('\n')}
  else -> R.drawable.ic_task_circle
}
`,
);
console.log(`Made ${names.length} icons`);
