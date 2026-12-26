/// <reference types="node" />
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { addDays, daysBetween, noonOf, toLocalDate } from './day.ts';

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

test('counts days across months, leap years and clock changes', () => {
  for (const zone of ['Asia/Kolkata', 'America/New_York', 'Africa/Cairo', 'Pacific/Apia']) {
    process.env.TZ = zone;
    assert.equal(addDays('2026-12-31', 1), '2027-01-01', zone);
    assert.equal(addDays('2028-03-01', -1), '2028-02-29', zone);
    let date = '2026-01-01';
    for (let day = 0; day < 730; day += 1) {
      const next = addDays(date, 1);
      assert.ok(next > date, `${zone}: ${date} is followed by ${next}`);
      assert.equal(addDays(next, -1), date, zone);
      assert.equal(daysBetween('2026-01-01', next), day + 1, `${zone} ${next}`);
      date = next;
    }
  }
});
