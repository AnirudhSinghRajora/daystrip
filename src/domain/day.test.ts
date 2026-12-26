/// <reference types="node" />
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { msUntilTomorrow, noonOf, toLocalDate } from './day.ts';

const HOUR = 60 * 60 * 1000;
const originalZone = process.env.TZ;

afterEach(() => {
  if (originalZone === undefined) delete process.env.TZ;
  else process.env.TZ = originalZone;
});

test('the same moment can be a different day in another time zone', () => {
  const moment = new Date('2026-12-26T20:00:00Z');
  process.env.TZ = 'Asia/Kolkata';
  assert.equal(toLocalDate(moment), '2026-12-27');
  process.env.TZ = 'America/New_York';
  assert.equal(toLocalDate(moment), '2026-12-26');
});

test('pads months and days', () => {
  assert.equal(toLocalDate(new Date(2027, 0, 5, 9)), '2027-01-05');
});

test('noon stays on the same day in every zone, including at the date line', () => {
  for (const zone of ['Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Africa/Cairo', 'Asia/Kolkata']) {
    process.env.TZ = zone;
    assert.equal(toLocalDate(noonOf('2026-04-24')), '2026-04-24', zone);
  }
});

test('counts down to tomorrow across month and year ends', () => {
  process.env.TZ = 'Asia/Kolkata';
  assert.equal(msUntilTomorrow(new Date(2026, 11, 31, 23)), HOUR);
});

test('days with a clock change are 23 or 25 hours long', () => {
  process.env.TZ = 'Europe/London';
  assert.equal(msUntilTomorrow(new Date(2026, 2, 29, 0)), 23 * HOUR);
  assert.equal(msUntilTomorrow(new Date(2026, 9, 25, 0)), 25 * HOUR);
});

test('handles a day that starts at 1:00 because midnight was skipped', () => {
  process.env.TZ = 'Africa/Cairo';
  const lateEvening = new Date(2026, 3, 23, 23);
  const next = new Date(lateEvening.getTime() + msUntilTomorrow(lateEvening));
  assert.equal(toLocalDate(next), '2026-04-24');
  assert.equal(msUntilTomorrow(lateEvening), HOUR);
});
