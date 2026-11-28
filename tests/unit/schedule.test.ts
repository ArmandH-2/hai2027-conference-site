import { describe, expect, it } from 'vitest';
import { keyDates } from '../../src/config/dates';
import { beirutToday, daysUntil, isShown, nextWindows, panelState } from '../../src/lib/schedule';

const m = {
  abstractDeadline: '2027-01-12',
  decision: '2027-01-25',
  fullPaperDeadline: '2027-03-01',
  conferenceEnd: '2027-03-19',
};

describe('beirutToday', () => {
  it('returns the calendar day in Beirut, not UTC', () => {
    expect(beirutToday(new Date('2027-01-12T21:30:00Z'))).toBe('2027-01-12');
    expect(beirutToday(new Date('2027-01-12T22:30:00Z'))).toBe('2027-01-13');
  });
  it('follows daylight saving (UTC+3 in summer)', () => {
    expect(beirutToday(new Date('2027-07-01T20:59:00Z'))).toBe('2027-07-01');
    expect(beirutToday(new Date('2027-07-01T21:01:00Z'))).toBe('2027-07-02');
  });
});

describe('daysUntil', () => {
  it('counts calendar days from Beirut today', () => {
    expect(daysUntil(new Date('2026-12-01T10:00:00Z'), '2027-01-12')).toBe(42);
  });
  it('is 0 on the day itself and negative after', () => {
    expect(daysUntil(new Date('2027-01-12T10:00:00Z'), '2027-01-12')).toBe(0);
    expect(daysUntil(new Date('2027-01-14T10:00:00Z'), '2027-01-12')).toBe(-2);
  });
  it('is not off by one across a daylight-saving change', () => {
    expect(daysUntil(new Date('2027-03-20T10:00:00Z'), '2027-04-05')).toBe(16);
  });
});

describe('panelState', () => {
  it.each([
    ['2027-01-12T21:30:00Z', 'open'],
    ['2027-01-12T22:30:00Z', 'awaiting-decision'],
    ['2027-01-25T10:00:00Z', 'awaiting-decision'],
    ['2027-01-26T08:00:00Z', 'full-paper'],
    ['2027-03-01T10:00:00Z', 'full-paper'],
    ['2027-03-02T08:00:00Z', 'program'],
    ['2027-03-19T10:00:00Z', 'program'],
    ['2027-03-20T08:00:00Z', 'past'],
  ] as const)('at %s is %s', (now, expected) => {
    expect(panelState(new Date(now), m)).toBe(expected);
  });
});

describe('isShown', () => {
  const now = new Date('2027-02-10T10:00:00Z');
  it('treats null bounds as open-ended', () => {
    expect(isShown(now, null, null)).toBe(true);
    expect(isShown(now, '2027-02-10', null)).toBe(true);
    expect(isShown(now, null, '2027-02-10')).toBe(true);
  });
  it('is inclusive on both ends and false outside', () => {
    expect(isShown(now, '2027-02-11', null)).toBe(false);
    expect(isShown(now, null, '2027-02-09')).toBe(false);
    expect(isShown(now, '2027-02-01', '2027-02-28')).toBe(true);
  });
});

describe('nextWindows', () => {
  const windows = nextWindows(keyDates);
  const nextOn = (instant: string) =>
    keyDates.filter((_, i) => isShown(new Date(instant), windows[i]!.from, windows[i]!.until)).map(({ id }) => id);

  it('marks exactly one milestone as next on any day up to the conference', () => {
    expect(nextOn('2026-12-01T10:00:00Z')).toEqual(['abstract-deadline']);
    expect(nextOn('2027-01-12T20:00:00Z')).toEqual(['abstract-deadline']);
    expect(nextOn('2027-01-13T08:00:00Z')).toEqual(['decision']);
    expect(nextOn('2027-03-19T10:00:00Z')).toEqual(['conference']);
  });

  it('marks none once the conference is over', () => {
    expect(nextOn('2027-03-20T08:00:00Z')).toEqual([]);
  });
});
