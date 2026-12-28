/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHOICES } from '../../domain/settings.ts';
import { themeFor } from './index.ts';
import { between, channels, contrast, READABLE } from './measure.ts';

/** Enough to tell a mark on the ruler from what is behind it. */
const VISIBLE = 1.25;
/** Enough for a large shape. Its words are measured apart from this. */
const DISTINCT = 1.07;
/** How strong a finished task's colour stays. The same as in BlockFace. */
const DONE_SHARE = 0.3;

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

      test(`${half}: buttons and panels stand out from the background`, () => {
        for (const place of ['ribbon', 'raised'] as const) {
          check(place, theme[place], channels(theme.background), DISTINCT);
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
