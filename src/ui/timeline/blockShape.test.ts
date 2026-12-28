/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blockShape, headerHeight, LINE } from './blockShape.ts';

const HOUR = 94;

test('a full-width task keeps everything on one line', () => {
  assert.deepEqual(blockShape(324, HOUR), {
    layout: 'row',
    crowded: false,
    icon: true,
    text: 'normal',
    smallRing: false,
    titleLines: 1,
    range: true,
    length: 'beside',
  });
  assert.equal(blockShape(324, 46).range, false);
  assert.equal(blockShape(324, 46).length, 'beside');
});

test('narrow tasks give the title the full width', () => {
  const third = blockShape(104, HOUR);
  assert.equal(third.layout, 'stack');
  assert.equal(third.titleLines, 2);
  assert.equal(third.length, 'below');
  assert.equal(blockShape(158, 62).length, 'beside');
});

test('short narrow tasks drop the icon before the title', () => {
  const shape = blockShape(104, 46);
  assert.equal(shape.icon, false);
  assert.equal(shape.titleLines, 2);
});

test('there is always room for the title', () => {
  for (let width = 40; width <= 340; width += 10) {
    for (let height = 20; height <= 400; height += 10) {
      const shape = blockShape(width, height);
      assert.ok(shape.titleLines >= 1);
      if (shape.layout === 'stack')
        assert.ok(headerHeight(shape.smallRing) + shape.titleLines * LINE[shape.text] <= height);
    }
  }
});

test('a task beside others knows it is crowded, whatever its height', () => {
  for (const height of [22, 46, HOUR, HOUR * 2]) {
    assert.equal(blockShape(155, height).crowded, true);
    assert.equal(blockShape(324, height).crowded, false);
  }
});
