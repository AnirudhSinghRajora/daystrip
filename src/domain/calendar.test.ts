import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { type CalendarEntry, calendarDay, momentsAround } from './calendar.ts';

const home = process.env.TZ;
afterEach(() => {
  if (home === undefined) delete process.env.TZ;
  else process.env.TZ = home;
});

const entry = (begin: string, end: string, more: Partial<CalendarEntry> = {}): CalendarEntry => ({
  event: '1',
  title: 'Dentist',
  begin: new Date(begin).getTime(),
  end: new Date(end).getTime(),
  allDay: false,
  color: '#4285F4',
  ...more,
});
const times = (entries: CalendarEntry[], date: string) =>
  calendarDay(entries, date).timed.map(({ start, duration }) => [start, duration]);

test('an event shows at its wall-clock time, and only on its own day', () => {
  const dentist = entry('2026-12-29T10:30', '2026-12-29T11:15');
  assert.deepEqual(times([dentist], '2026-12-29'), [[630, 45]]);
  assert.deepEqual(times([dentist], '2026-12-28'), []);
  assert.deepEqual(times([dentist], '2026-12-30'), []);
});

test('a time zone change moves events to the new clock', () => {
  const call = entry('2026-12-29T18:00Z', '2026-12-29T19:00Z');
  process.env.TZ = 'Europe/London';
  assert.deepEqual(times([call], '2026-12-29'), [[1080, 60]]);
  process.env.TZ = 'Asia/Kolkata';
  assert.deepEqual(times([call], '2026-12-29'), [[1410, 30]]);
  assert.deepEqual(times([call], '2026-12-30'), [[0, 30]]);
});

test('an event past midnight is split between its days', () => {
  const party = entry('2026-12-31T22:00', '2027-01-01T01:30');
  assert.deepEqual(times([party], '2026-12-31'), [[1320, 120]]);
  assert.deepEqual(times([party], '2027-01-01'), [[0, 90]]);
});

test('an event past midnight says when it really begins and ends, on both days', () => {
  const party = entry('2026-12-31T22:00', '2027-01-01T01:30');
  for (const date of ['2026-12-31', '2027-01-01']) {
    const [part] = calendarDay([party], date).timed;
    assert.deepEqual([part?.from, part?.until], [1320, 90]);
  }
});

test('an event that ends at midnight stays off the next day', () => {
  const film = entry('2026-12-29T22:00', '2026-12-30T00:00');
  assert.deepEqual(times([film], '2026-12-29'), [[1320, 120]]);
  assert.deepEqual(times([film], '2026-12-30'), []);
});

test('an event of no length gets a small block that stays inside the day', () => {
  assert.deepEqual(times([entry('2026-12-29T09:00', '2026-12-29T09:00')], '2026-12-29'), [
    [540, 15],
  ]);
  assert.deepEqual(times([entry('2026-12-29T00:00', '2026-12-29T00:00')], '2026-12-29'), [[0, 15]]);
  assert.deepEqual(times([entry('2026-12-29T23:55', '2026-12-29T23:55')], '2026-12-29'), [
    [1425, 15],
  ]);
});

test('an all-day event keeps its date in every time zone', () => {
  const holiday = entry('2026-12-25T00:00Z', '2026-12-26T00:00Z', { allDay: true });
  for (const zone of ['Pacific/Auckland', 'America/Los_Angeles', 'Asia/Kolkata']) {
    process.env.TZ = zone;
    const on = (date: string) => calendarDay([holiday], date).allDay.length;
    assert.deepEqual([on('2026-12-24'), on('2026-12-25'), on('2026-12-26')], [0, 1, 0], zone);
  }
});

test('the days in the middle of a long event are all-day', () => {
  const trip = entry('2026-12-28T15:00', '2026-12-30T11:00');
  assert.deepEqual(times([trip], '2026-12-28'), [[900, 540]]);
  assert.equal(calendarDay([trip], '2026-12-29').allDay.length, 1);
  assert.deepEqual(times([trip], '2026-12-29'), []);
  assert.deepEqual(times([trip], '2026-12-30'), [[0, 660]]);
});

test('an event while the clocks go back still has a length', () => {
  process.env.TZ = 'Europe/London';
  // 01:30 summer time to 01:10 winter time, 40 minutes later.
  const night = entry('2026-10-25T00:30Z', '2026-10-25T01:10Z');
  assert.deepEqual(times([night], '2026-10-25'), [[90, 15]]);
});

test('the phone is asked about the whole day, and its all-day events, in the furthest zones', () => {
  const date = '2026-12-25';
  for (const zone of ['Pacific/Kiritimati', 'Etc/GMT+12']) {
    process.env.TZ = zone;
    const { from, to } = momentsAround(date, 0);
    assert.ok(from <= new Date(`${date}T00:00`).getTime(), zone);
    assert.ok(to >= new Date('2026-12-26T00:00').getTime(), zone);
    assert.ok(from < Date.UTC(2026, 11, 26) && to > Date.UTC(2026, 11, 25), zone);
  }
});
