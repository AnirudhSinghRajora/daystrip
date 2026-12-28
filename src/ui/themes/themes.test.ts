/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHOICES } from '../../domain/settings.ts';
import { themeFor } from './index.ts';

/** What WCAG AA asks of normal text. */
const READABLE = 4.5;
/** Enough to tell a mark on the ruler from what is behind it. */
const VISIBLE = 1.25;
/** How strong a finished task's colour stays. The same as in BlockFace. */
const DONE_SHARE = 0.3;

const channels = (color: string) => {
  assert.match(color, /^#[0-9A-F]{6}$/, `${color} should look like #1A2B3C`);
  return [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16) / 255);
};
const luminance = (rgb: number[]) => {
  const [r = 0, g = 0, b = 0] = rgb.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function contrast(one: number[], other: number[]) {
  const [light = 0, dark = 0] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}
const between = (from: number[], to: number[], share: number) =>
  from.map((value, index) => value + ((to[index] ?? 0) - value) * share);

for (const name of CHOICES.theme) {
  for (const dark of [false, true]) {
    for (const black of dark ? [false, true] : [false]) {
      const theme = themeFor(name, dark, black);
      const half = `${name}, ${dark ? 'dark' : 'light'}${black ? ' on black' : ''}`;
      const check = (what: string, color: string, behind: number[], least: number) => {
        const found = contrast(channels(color), behind);
        assert.ok(found >= least, `${half}: ${what} has ${found.toFixed(2)}, needs ${least}`);
      };

      test(`${half}: words can be read everywhere they appear`, () => {
        for (const place of ['background', 'ribbon', 'chip', 'raised'] as const) {
          check(`ink on ${place}`, theme.ink, channels(theme[place]), READABLE);
          check(`muted on ${place}`, theme.muted, channels(theme[place]), READABLE);
        }
        for (const place of ['background', 'ribbon', 'raised'] as const) {
          check(`now on ${place}`, theme.now, channels(theme[place]), READABLE);
        }
        check('onNow on now', theme.onNow, channels(theme.now), READABLE);
      });

      test(`${half}: tasks can be read, before and after they are done`, () => {
        for (const [color, value] of Object.entries(theme.blocks)) {
          check(`words on ${color}`, theme.blockInk, channels(value), READABLE);
          const pale = between(channels(theme.ribbon), channels(value), DONE_SHARE);
          check(`words on finished ${color}`, theme.ink, pale, READABLE);
        }
      });

      test(`${half}: the ruler can be seen`, () => {
        for (const place of ['ribbon', 'elapsed'] as const) {
          check(`tick on ${place}`, theme.tick, channels(theme[place]), VISIBLE);
        }
      });
    }
  }

  test(`${name}: no two task colours look the same`, () => {
    const blocks = Object.entries(themeFor(name, true, false).blocks);
    for (const [index, [first, one]] of blocks.entries()) {
      for (const [second, other] of blocks.slice(index + 1)) {
        const gaps = channels(one).map((value, at) => value - (channels(other)[at] ?? 0));
        assert.ok(Math.hypot(...gaps) > 0.12, `${first} and ${second} are too close`);
      }
    }
  });
}
