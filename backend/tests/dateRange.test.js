/**
 * Unit test helper rentang tanggal audit (`utils/dateRange.js`).
 *
 * Memastikan batas hari mengikuti WIB, nilai ISO ber-offset dihormati, dan
 * resolusi kanonik/alias konsisten dengan perilaku service.
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDateRangeBoundary, resolveDateRange } from '../src/utils/dateRange.js';

describe('Helper rentang tanggal audit', () => {
  test('tanggal tanpa jam memakai batas hari WIB', () => {
    assert.equal(
      parseDateRangeBoundary('2026-11-01').toISOString(),
      '2026-10-31T17:00:00.000Z'
    );
    assert.equal(
      parseDateRangeBoundary('2026-11-30', { endOfDay: true }).toISOString(),
      '2026-11-30T16:59:59.999Z'
    );
  });

  test('nilai ISO ber-offset dihormati apa adanya', () => {
    assert.equal(
      parseDateRangeBoundary('2026-11-01T00:00:00+07:00').toISOString(),
      '2026-10-31T17:00:00.000Z'
    );
    assert.equal(
      parseDateRangeBoundary('2026-11-01T00:00:00Z').toISOString(),
      '2026-11-01T00:00:00.000Z'
    );
  });

  test('nilai kosong menghasilkan null', () => {
    assert.equal(parseDateRangeBoundary(''), null);
    assert.equal(parseDateRangeBoundary('   '), null);
    assert.equal(parseDateRangeBoundary(undefined), null);
    assert.equal(parseDateRangeBoundary(null), null);
  });

  test('resolveDateRange memprioritaskan nama kanonik', () => {
    assert.deepEqual(
      resolveDateRange({
        startDate: '2026-11-01',
        from: '2026-10-01',
        endDate: '2026-11-30',
        to: '2026-12-31',
      }),
      { start: '2026-11-01', end: '2026-11-30' }
    );
    assert.deepEqual(resolveDateRange({ from: '2026-10-01', to: '2026-10-31' }), {
      start: '2026-10-01',
      end: '2026-10-31',
    });
    assert.deepEqual(resolveDateRange({ startDate: '', from: '2026-10-01' }), {
      start: '2026-10-01',
      end: null,
    });
  });
});
