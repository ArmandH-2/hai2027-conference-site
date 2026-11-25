import { describe, expect, it } from 'vitest';
import { pluralForm } from '../../src/lib/plural';

const days = {
  one: 'يوم واحد متبقٍّ',
  two: 'يومان متبقيان',
  few: '{n} أيام متبقية',
  many: '{n} يومًا متبقيًا',
  other: '{n} يوم متبقٍّ',
};

describe('pluralForm', () => {
  it('selects the Arabic plural category and uses Western digits', () => {
    expect([1, 2, 3, 11, 100].map((n) => pluralForm('ar', n, days))).toEqual([
      'يوم واحد متبقٍّ',
      'يومان متبقيان',
      '3 أيام متبقية',
      '11 يومًا متبقيًا',
      '100 يوم متبقٍّ',
    ]);
  });
  it('selects English forms', () => {
    const forms = { one: '{n} day left', other: '{n} days left' };
    expect(pluralForm('en', 1, forms)).toBe('1 day left');
    expect(pluralForm('en', 5, forms)).toBe('5 days left');
  });
  it('falls back to other when a category has no form', () => {
    expect(pluralForm('en', 1, { other: '{n} items' })).toBe('1 items');
  });
});
