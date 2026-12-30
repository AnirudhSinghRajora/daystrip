/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUPS, gridRows, ROW_HEIGHT, rowOffsets, type Section, sectionAt } from './gridRows.ts';

const VIEW = 500;
const rows = gridRows(['dog'], 7);
const offsets = rowOffsets(rows);
const end = (offsets.at(-1) ?? 0) + ROW_HEIGHT.icons - VIEW;
const startOf = (section: Section) =>
  offsets[rows.findIndex((row) => row.section === section)] ?? 0;
const at = (y: number, tapped: Section | null = null) =>
  sectionAt(rows, offsets, { y, end }, tapped);

test('marks the group at the top of the list', () => {
  assert.equal(at(0), 'recent');
  assert.equal(at(-40), 'recent');
  assert.equal(at(startOf('sport')), 'sport');
  assert.equal(at(startOf('sport') - 30), 'health');
});

test('the end of the list marks the last group, which is too short to reach the top', () => {
  assert.ok(startOf('nature') > end);
  assert.equal(at(end), 'nature');
  assert.equal(at(end + 30), 'nature');
  assert.notEqual(at(end - 60), 'nature');
});

test('every group can be marked by tapping it, until the list is scrolled', () => {
  for (const section of ['recent', ...GROUPS] as const) {
    assert.equal(at(Math.min(startOf(section), end), section), section);
  }
  assert.equal(at(startOf('food'), 'nature'), 'food');
});

test('a list that fits without scrolling starts at its first group', () => {
  assert.equal(sectionAt(rows, offsets, { y: 0, end: -100 }, null), 'recent');
});
