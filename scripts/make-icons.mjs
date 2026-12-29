#!/usr/bin/env node
// Writes the drawing of every task icon to src/ui/icons/drawings.ts. Run it after changing
// src/domain/icons.ts or updating Lucide:
//
//     node scripts/make-icons.mjs && npm run format
//
// Lucide's own components would each be loaded when the app opens, and the home screen
// widgets can't use them. One line of text per icon works for both. It only has moves,
// lines and curves (M, L and C, never relative), so it is easy to read anywhere.

import { readFileSync, writeFileSync } from 'node:fs';
import { TASK_ICONS } from '../src/domain/icons.ts';

/** Names from before there was a choice. They are saved with people's tasks. */
const LUCIDE_NAMES = {
  circle: 'circle-dashed',
  meal: 'utensils',
  work: 'laptop',
  call: 'phone',
  study: 'book-open',
  exercise: 'dumbbell',
  walk: 'footprints',
  shopping: 'shopping-bag',
  home: 'house',
  travel: 'bus',
  sleep: 'bed',
};

const root = new URL('../', import.meta.url);
const icons = new URL('node_modules/lucide-react-native/dist/esm/icons/', root);

/** The shapes of a Lucide icon. Read as text, because importing it needs React Native. */
function shapesOf(file) {
  const text = readFileSync(new URL(`${file}.mjs`, icons), 'utf8');
  // Lucide keeps an icon's old name as a pointer to its new one.
  const renamed = text.match(/export \{ default \} from '\.\/([\w-]+)\.mjs'/);
  if (renamed) return shapesOf(renamed[1]);
  const [, data] = text.match(/const __iconData = (\{[\s\S]*?\n\});/);
  return new Function(`return ${data}`)().node;
}

/** Any shape as an SVG path. */
function toPath([kind, shape]) {
  const n = (name) => Number(shape[name] ?? 0);
  const oval = (rx, ry) =>
    `M${n('cx') - rx} ${n('cy')}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
  switch (kind) {
    case 'path':
      return shape.d;
    case 'line':
      return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
    case 'polyline':
      return `M${shape.points}`;
    case 'circle':
      return oval(n('r'), n('r'));
    case 'ellipse':
      return oval(n('rx'), n('ry'));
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

const ARGUMENTS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

/** Splits a path into commands, each with exactly the numbers it needs. */
function commandsOf(path) {
  const commands = [];
  for (const [, letter, rest] of path.matchAll(/([a-z])([^a-z]*)/gi)) {
    const count = ARGUMENTS[letter.toLowerCase()];
    const numbers = [];
    let left = rest;
    while (true) {
      left = left.replace(/^[\s,]+/, '');
      if (!left) break;
      // The two flags of an arc may be written without anything between them.
      const flag = count === 7 && [3, 4].includes(numbers.length % 7);
      const [text] = left.match(flag ? /^[01]/ : /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i);
      numbers.push(Number(text));
      left = left.slice(text.length);
    }
    if (count === 0) commands.push([letter]);
    for (let at = 0; at < numbers.length; at += count) {
      // More pairs after a move are lines.
      const next = at === 0 ? letter : ({ m: 'l', M: 'L' }[letter] ?? letter);
      commands.push([next, ...numbers.slice(at, at + count)]);
    }
  }
  return commands;
}

/** An arc as curves of a quarter turn at most. From the notes on arcs in the SVG standard. */
function arcToCurves(x1, y1, [rx, ry, tilt, large, sweep, x2, y2]) {
  if (x1 === x2 && y1 === y2) return [];
  if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
  const phi = (tilt * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const [dx, dy] = [(x1 - x2) / 2, (y1 - y2) / 2];
  const [x, y] = [cos * dx + sin * dy, cos * dy - sin * dx];
  const grow = Math.max(1, Math.sqrt((x / rx) ** 2 + (y / ry) ** 2));
  const [a, b] = [Math.abs(rx) * grow, Math.abs(ry) * grow];
  const under = (a * y) ** 2 + (b * x) ** 2;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (a * b) ** 2 - under) / under);
  const [cx, cy] = [(k * a * y) / b, (-k * b * x) / a];
  const from = Math.atan2((y - cy) / b, (x - cx) / a);
  let turn = Math.atan2((-y - cy) / b, (-x - cx) / a) - from;
  if (sweep && turn < 0) turn += 2 * Math.PI;
  if (!sweep && turn > 0) turn -= 2 * Math.PI;
  const parts = Math.ceil(Math.abs(turn) / (Math.PI / 2) - 1e-6);
  const pull = (4 / 3) * Math.tan(turn / parts / 4);
  const place = (u, v) => [
    cos * a * u - sin * b * v + cos * cx - sin * cy + (x1 + x2) / 2,
    sin * a * u + cos * b * v + sin * cx + cos * cy + (y1 + y2) / 2,
  ];
  return Array.from({ length: parts }, (_, part) => {
    const [s, e] = [from + (turn * part) / parts, from + (turn * (part + 1)) / parts];
    return [
      ...place(Math.cos(s) - pull * Math.sin(s), Math.sin(s) + pull * Math.cos(s)),
      ...place(Math.cos(e) + pull * Math.sin(e), Math.sin(e) - pull * Math.cos(e)),
      ...place(Math.cos(e), Math.sin(e)),
    ];
  });
}

/** The same path with only M, L and C. */
function simplify(path) {
  let [x, y, startX, startY] = [0, 0, 0, 0];
  /** The last point a curve was pulled towards, for the ones that carry on from it. */
  let pulled = null;
  const drawn = [];
  const add = (letter, points) => {
    drawn.push(letter + points.map((point) => Number(point.toFixed(2))).join(' '));
    [x, y] = points.slice(-2);
  };
  for (const [letter, ...numbers] of commandsOf(path)) {
    const kind = letter.toLowerCase();
    const relative = letter === kind;
    const shift = (list) => list.map((n, at) => (relative ? n + (at % 2 ? y : x) : n));
    const mirrored = (before) =>
      pulled?.kind === before ? [2 * x - pulled.x, 2 * y - pulled.y] : [x, y];
    const [fromX, fromY] = [x, y];
    let pull = null;
    if (kind === 'm') {
      add('M', shift(numbers));
      [startX, startY] = [x, y];
    } else if (kind === 'l') add('L', shift(numbers));
    else if (kind === 'h') add('L', [relative ? x + numbers[0] : numbers[0], y]);
    else if (kind === 'v') add('L', [x, relative ? y + numbers[0] : numbers[0]]);
    else if (kind === 'z') {
      if (x !== startX || y !== startY) add('L', [startX, startY]);
    } else if (kind === 'c' || kind === 's') {
      const points = [...(kind === 's' ? mirrored('c') : []), ...shift(numbers)];
      add('C', points);
      pull = { kind: 'c', x: points[2], y: points[3] };
    } else if (kind === 'q' || kind === 't') {
      const [px, py, toX, toY] = [...(kind === 't' ? mirrored('q') : []), ...shift(numbers)];
      const near = (a, b) => a + (2 / 3) * (b - a);
      add('C', [near(fromX, px), near(fromY, py), near(toX, px), near(toY, py), toX, toY]);
      pull = { kind: 'q', x: px, y: py };
    } else {
      const arc = [...numbers.slice(0, 5), ...shift(numbers.slice(5))];
      for (const curve of arcToCurves(fromX, fromY, arc)) add('C', curve);
    }
    pulled = pull;
  }
  return drawn.join('');
}

const lines = TASK_ICONS.map((name) => {
  const drawing = shapesOf(LUCIDE_NAMES[name] ?? name).map((shape) => simplify(toPath(shape)));
  return `  '${name}': '${drawing.join('')}',`;
});
writeFileSync(
  new URL('src/ui/icons/drawings.ts', root),
  `// Made by scripts/make-icons.mjs from Lucide, ISC licence. Don't change it by hand.
import type { TaskIcon } from '../../domain/icons';

/** Drawn on a square of 24, with only moves, lines and curves. */
export const drawings: Record<TaskIcon, string> = {
${lines.join('\n')}
};
`,
);
console.log(`Made ${lines.length} icons`);
