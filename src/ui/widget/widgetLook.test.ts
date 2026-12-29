/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHOICES } from '../../domain/settings.ts';
import { between, channels, contrast, READABLE } from '../themes/measure.ts';
import { widgetLook } from './widgetLook.ts';

for (const theme of CHOICES.theme) {
  test(`${theme}: quiet text on a widget can be read, and is quieter than the rest`, () => {
    const { look } = widgetLook({ theme, mode: 'phone', black: false });
    assert.ok(look.muted < 1, 'quieter');
    for (const half of ['light', 'dark'] as const) {
      const surface = channels(look[half].surface);
      const found = contrast(between(surface, channels(look[half].ink), look.muted), surface);
      assert.ok(found >= READABLE, `${half} has ${found.toFixed(2)}`);
    }
  });
}

test('someone who always wants one half gets it whatever the phone does', () => {
  const both = widgetLook({ theme: 'nord', mode: 'phone', black: false }).look;
  assert.notDeepEqual(both.light, both.dark);
  for (const mode of ['light', 'dark'] as const) {
    const { look } = widgetLook({ theme: 'nord', mode, black: false });
    assert.deepEqual([look.light, look.dark], [both[mode], both[mode]]);
  }
});

for (const theme of CHOICES.theme) {
  test(`${theme}: reminders get the theme's own colour, one for light and one for dark`, () => {
    const { look } = widgetLook({ theme, mode: 'phone', black: false });
    for (const { accent } of [look.light, look.dark]) assert.match(accent, /^#[0-9A-F]{6}$/i);
    assert.notEqual(look.light.accent, look.dark.accent);
  });
}

test('a pure black background shows between the bands', () => {
  const { look } = widgetLook({ theme: 'daystrip', mode: 'phone', black: true });
  assert.equal(look.dark.seam, '#000000');
  assert.notEqual(look.light.seam, '#000000');
});
