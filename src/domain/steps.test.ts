/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstShown, progressOf, tidySteps, toggleStep, unticked } from './steps.ts';
import type { Step } from './task.ts';

/** One letter for each step, in capitals once it is done. */
const list = (letters: string): Step[] =>
  [...letters].map((letter) => ({ title: letter.toLowerCase(), done: letter < 'a' }));

test('a step can be ticked and unticked without touching the others', () => {
  assert.deepEqual(toggleStep(list('Abc'), 1), list('ABc'));
  assert.deepEqual(toggleStep(list('ABc'), 0), list('aBc'));
});

test('a new day starts with nothing ticked', () => {
  assert.deepEqual(unticked(list('ABc')), list('abc'));
});

test('empty lines and stray spaces are left out', () => {
  const written = [
    { title: '  Find the form ', done: true },
    { title: '   ', done: false },
    { title: '', done: true },
  ];
  assert.deepEqual(tidySteps(written), [{ title: 'Find the form', done: true }]);
});

test('progress counts what is ticked, and is nothing without steps', () => {
  assert.deepEqual(progressOf(list('AbC')), { done: 2, total: 3 });
  assert.equal(progressOf([]), null);
});

test('a short list starts at the step before the first one left', () => {
  assert.equal(firstShown(list('abcdef'), 3), 0);
  assert.equal(firstShown(list('Abcdef'), 3), 0);
  assert.equal(firstShown(list('ABCdef'), 3), 2);
});

test('a list never ends early, and shows everything when it fits', () => {
  assert.equal(firstShown(list('ABCDEf'), 3), 3);
  assert.equal(firstShown(list('ABCDEF'), 3), 3);
  assert.equal(firstShown(list('ABc'), 5), 0);
});
