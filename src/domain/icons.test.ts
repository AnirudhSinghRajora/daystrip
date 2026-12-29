/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { en } from '../strings/en.ts';
import { findIcons, iconName } from './findIcons.ts';
import { guessIcon, iconFor } from './guessIcon.ts';
import { TASK_ICONS } from './icons.ts';
import { readRecent, withRecent, writeRecent } from './recentIcons.ts';

const { words } = en.icons;
const keywords = en.iconKeywords;
const find = (query: string) => findIcons(query, words);

test('every icon is there once, with a name of its own', () => {
  assert.equal(new Set(TASK_ICONS).size, TASK_ICONS.length);
  const names = TASK_ICONS.map((icon) => iconName(words[icon]).toLowerCase());
  assert.deepEqual(
    names.filter((name, at) => name === '' || names.indexOf(name) !== at),
    [],
  );
});

test('icons from before there was a choice keep their names', () => {
  const first = ['circle', 'sun', 'coffee', 'meal', 'work', 'call', 'study', 'exercise'];
  const others = ['walk', 'shopping', 'home', 'travel', 'music', 'sleep'];
  for (const name of [...first, ...others]) assert.ok((TASK_ICONS as string[]).includes(name));
  assert.equal(TASK_ICONS[0], 'circle');
});

test('no word in a title could mean two icons', () => {
  const all = Object.values(keywords).flat();
  assert.deepEqual(
    all.filter((word, at) => all.indexOf(word) !== at),
    [],
  );
  for (const word of all) assert.equal(word, word.toLowerCase());
});

test('search finds icons by what they show and what they are for', () => {
  assert.equal(find('dog')[0], 'dog');
  assert.equal(find('DENTIST')[0], 'toothbrush');
  assert.ok(find('birthday').includes('cake'));
  assert.ok(find('water plants').includes('plant-pot'));
  assert.deepEqual(find('xyzzy'), []);
  assert.deepEqual(find('  '), []);
});

test('search works while typing, and puts what an icon shows first', () => {
  assert.ok(find('sto').includes('timer'));
  assert.equal(find('car')[0], 'car');
});

test('search works in other scripts and with accents', () => {
  const other = { ...words, coffee: 'चाय, कॉफ़ी', cake: 'Crème, gâteau' };
  assert.deepEqual(findIcons('चाय', other), ['coffee']);
  assert.deepEqual(findIcons('gateau', other), ['cake']);
});

test('a new task gets the icon that fits its name, until one is chosen', () => {
  assert.equal(iconFor('Walk the dog', null, null, keywords), 'walk');
  assert.equal(iconFor('Walk the dog', null, 'paw-print', keywords), 'paw-print');
  assert.equal(iconFor('Walk the dog', null, 'auto', keywords), 'walk');
});

test('a chosen icon stays when the task gets another name', () => {
  const chosen = { title: 'Lunch', icon: 'pizza' } as const;
  assert.equal(iconFor('Dinner', chosen, null, keywords), 'pizza');
  assert.equal(iconFor('Gym', chosen, null, keywords), 'pizza');
  assert.equal(iconFor('Gym', chosen, 'auto', keywords), 'exercise');
});

test('an icon that came from the name follows a new one', () => {
  const guessed = { title: 'Lunch', icon: 'meal' } as const;
  assert.equal(iconFor('Gym', guessed, null, keywords), 'exercise');
  assert.equal(iconFor('Something else', guessed, null, keywords), 'meal');
  assert.equal(guessIcon('Something else', keywords), 'circle');
});

test('the time of day only picks an icon when nothing else does', () => {
  assert.equal(guessIcon('Morning walk', keywords), 'walk');
  assert.equal(guessIcon('Morning routine', keywords), 'sun');
  assert.equal(guessIcon('Read in the morning', keywords), 'study');
});

test('recent icons are newest first, once each, and never too many', () => {
  assert.deepEqual(withRecent(['dog', 'cat'], 'cat'), ['cat', 'dog']);
  const many = TASK_ICONS.reduce<ReturnType<typeof withRecent>>(withRecent, []);
  assert.equal(many.length, 14);
  assert.equal(many[0], TASK_ICONS.at(-1));
  assert.deepEqual(readRecent(writeRecent(many)), many);
  assert.deepEqual(readRecent(null), []);
  assert.deepEqual(readRecent('dog nonsense dog cat'), ['dog', 'cat']);
});
