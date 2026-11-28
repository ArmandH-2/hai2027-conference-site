import { describe, expect, it } from 'vitest';
import { formatDate, formatDateRange } from '../../src/lib/dates';

describe('formatDate', () => {
  it('formats Arabic with the Levantine month and the standard month in brackets', () => {
    expect(formatDate('ar', '2027-01-12')).toBe('12 كانون الثاني (يناير) 2027');
  });
  it('formats English and French', () => {
    expect(formatDate('en', '2027-01-12')).toBe('12 January 2027');
    expect(formatDate('fr', '2027-01-12')).toBe('12 janvier 2027');
  });
  it('uses the French ordinal for the first of the month', () => {
    expect(formatDate('fr', '2027-03-01')).toBe('1er mars 2027');
  });
  it('rejects impossible or malformed dates', () => {
    expect(() => formatDate('en', '2027-02-30')).toThrow();
    expect(() => formatDate('en', '2027-2-3')).toThrow();
    expect(() => formatDate('en', 'soon')).toThrow();
  });
  it('does not depend on the machine time zone', () => {
    expect(formatDate('en', '2027-01-01')).toBe('1 January 2027');
    expect(formatDate('en', '2027-12-31')).toBe('31 December 2027');
  });
});

describe('formatDateRange', () => {
  it('formats a same-month range per locale', () => {
    expect(formatDateRange('ar', '2027-03-18', '2027-03-19')).toBe('18 و19 آذار (مارس) 2027');
    expect(formatDateRange('en', '2027-03-18', '2027-03-19')).toBe('18–19 March 2027');
    expect(formatDateRange('fr', '2027-03-18', '2027-03-19')).toBe('18–19 mars 2027');
  });
  it('uses 1er for a French range starting on the first', () => {
    expect(formatDateRange('fr', '2027-03-01', '2027-03-02')).toBe('1er–2 mars 2027');
  });
  it('names two consecutive days as a pair for running text', () => {
    expect(formatDateRange('ar', '2027-03-18', '2027-03-19', 'pair')).toBe('18 و19 آذار (مارس) 2027');
    expect(formatDateRange('en', '2027-03-18', '2027-03-19', 'pair')).toBe('18 and 19 March 2027');
    expect(formatDateRange('fr', '2027-03-18', '2027-03-19', 'pair')).toBe('18 et 19 mars 2027');
    expect(() => formatDateRange('en', '2027-03-18', '2027-03-20', 'pair')).toThrow();
  });
  it('throws when the dates are in different months or reversed', () => {
    expect(() => formatDateRange('en', '2027-03-30', '2027-04-01')).toThrow();
    expect(() => formatDateRange('en', '2027-03-19', '2027-03-18')).toThrow();
  });
});

describe('test environment', () => {
  // Proves the tz-los-angeles project really changed the time zone (January is UTC-8).
  it.runIf(process.env.TZ === 'America/Los_Angeles')('runs in Los Angeles time', () => {
    expect(new Date(2027, 0, 12).getTimezoneOffset()).toBe(480);
  });
});
