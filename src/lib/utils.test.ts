import { describe, expect, it } from 'vitest';
import { formatDate } from './utils';

describe('formatDate', () => {
  it('formats an English long date', () => {
    expect(formatDate(new Date('2025-01-15'), 'en')).toBe('January 15, 2025');
  });

  it('formats an Indonesian long date', () => {
    expect(formatDate(new Date('2025-01-15'), 'id-ID')).toBe('15 Januari 2025');
  });

  // Formats in UTC whatever the machine's time zone: the first and last minute of a UTC day give the same date.
  it('keeps the UTC calendar day at both ends of the day', () => {
    expect(formatDate(new Date('2025-01-15T00:00:00Z'), 'en')).toBe(
      'January 15, 2025',
    );
    expect(formatDate(new Date('2025-01-15T23:59:00Z'), 'en')).toBe(
      'January 15, 2025',
    );
  });
});
