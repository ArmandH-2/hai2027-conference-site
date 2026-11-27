import { ar } from './ar';
import { en } from './en';
import type { UiStrings } from './ui';

const strings = { ar, en } satisfies Record<'ar' | 'en', UiStrings>;

export function t(locale: 'ar' | 'en'): UiStrings {
  return strings[locale];
}
