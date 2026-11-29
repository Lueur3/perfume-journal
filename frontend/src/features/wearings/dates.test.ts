import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { localDateTime, periodBounds, wearingInstant } from './dates';
import { wearingHistory } from './history';
import type { CollectionItemDetails } from '../../api/types';

beforeEach(() => vi.stubEnv('TZ', 'Europe/Amsterdam'));
afterEach(() => vi.unstubAllEnvs());

describe('local wearing dates', () => {
  it('converts local winter and summer times to their actual UTC instants', () => {
    expect(wearingInstant('2026-11-29', '12:30')).toBe('2026-11-29T11:30:00.000Z');
    expect(wearingInstant('2026-07-29', '12:30')).toBe('2026-07-29T10:30:00.000Z');
  });

  it('preserves an unchanged timestamp, including microseconds and the second repeated DST hour', () => {
    const original = '2026-10-25T01:30:00.123456Z';
    const parts = localDateTime(original);
    expect(parts).toEqual({ date: '2026-10-25', time: '02:30:00.123' });
    expect(wearingInstant(parts.date, parts.time, original)).toBe(original);
  });

  it('rejects a nonexistent spring clock-change time rather than shifting it silently', () => {
    expect(() => wearingInstant('2026-03-29', '02:30')).toThrow('Check the wearing date and time.');
  });

  it('rejects missing dates, invalid days and missing time', () => {
    for (const [date, time] of [['', '12:00'], ['2026-02-30', '12:00'], ['2026-11-29', '']]) {
      expect(() => wearingInstant(date, time)).toThrow();
    }
  });

  it('uses calendar midnights across both 23-hour and 25-hour days', () => {
    const spring = periodBounds({ from: '2026-03-29', to: '2026-03-29' });
    const autumn = periodBounds({ from: '2026-10-25', to: '2026-10-25' });
    expect(spring.before - spring.from).toBe(23 * 60 * 60 * 1000);
    expect(autumn.before - autumn.from).toBe(25 * 60 * 60 * 1000);
  });

  it('allows either open bound and rejects reversed or invalid periods', () => {
    expect(periodBounds({ from: '', to: '' })).toEqual({ from: -Infinity, before: Infinity });
    expect(periodBounds({ from: '2026-11-29', to: '' }).before).toBe(Infinity);
    expect(periodBounds({ from: '', to: '2026-11-29' }).from).toBe(-Infinity);
    expect(() => periodBounds({ from: '2026-11-30', to: '2026-11-29' })).toThrow('start date');
    expect(() => periodBounds({ from: '2026-02-30', to: '' })).toThrow();
  });
});

describe('history periods', () => {
  it('includes the last whole local day and archived items, excludes the following midnight, and sorts ties by id', () => {
    const instants = ['2026-11-28T22:59:59Z', '2026-11-28T23:00:00Z',
      '2026-11-29T22:59:59Z', '2026-11-29T23:00:00Z', '2026-11-29T22:59:59Z'];
    const item: CollectionItemDetails = { id: 3, perfume_id: 1, kind: 'bottle', status: 'archived',
      initial_volume_ml: null, acquired_on: null, wearings: instants.map((worn_at, index) => ({
        id: index + 1, collection_item_id: 3, worn_at, rating: null, comment: null,
      })) };
    expect(wearingHistory([item], { from: '2026-11-29', to: '2026-11-29' })
      .map(({ wearing }) => wearing.id)).toEqual([5, 3, 2]);
    expect(item.wearings.map((entry) => entry.id)).toEqual([1, 2, 3, 4, 5]);
    expect(wearingHistory([item], { from: '2026-12-01', to: '' })).toEqual([]);
  });
});
