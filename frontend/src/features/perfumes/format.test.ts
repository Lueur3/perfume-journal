import { describe, expect, it } from 'vitest';
import { acquisitionDate, sourceUrl, wearingDate } from './format';

describe('source links', () => {
  it('accepts ordinary HTTPS references', () => {
    expect(sourceUrl('https://example.com/perfume')).toBe('https://example.com/perfume');
  });
  it.each([null, '', 'not a URL', 'javascript:alert(1)', 'data:text/html,test'])('rejects %s', (value) => {
    expect(sourceUrl(value)).toBeNull();
  });
});

describe('dates', () => {
  it('preserves an acquisition calendar date', () => {
    expect(acquisitionDate('2026-11-28')).toBe('28 November 2026');
  });
  it('formats equivalent wearing instants identically', () => {
    expect(wearingDate('2026-11-28T23:30:00+03:00')).toBe(wearingDate('2026-11-28T20:30:00Z'));
  });
});
