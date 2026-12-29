/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TASK_ICONS } from '../../domain/icons.ts';
import { drawings } from './drawings.ts';

/** How many numbers follow each letter. */
const COUNTS: Record<string, number> = { M: 2, L: 2, C: 6 };

test('every icon has a drawing that the widgets can read', () => {
  assert.deepEqual(Object.keys(drawings).sort(), [...TASK_ICONS].sort());
  for (const icon of TASK_ICONS) {
    const parts = [...drawings[icon].matchAll(/([A-Za-z])([^A-Za-z]*)/g)];
    assert.equal(parts.map(([all]) => all).join(''), drawings[icon]);
    assert.equal(parts[0]?.[1], 'M', icon);
    for (const [, letter = '', rest = ''] of parts) {
      const numbers = rest.split(' ').map(Number);
      assert.equal(numbers.length, COUNTS[letter], `${icon} ${letter}`);
      // Curves may be pulled a little outside of the square.
      assert.ok(
        numbers.every((number) => number > -6 && number < 30),
        icon,
      );
    }
  }
});
