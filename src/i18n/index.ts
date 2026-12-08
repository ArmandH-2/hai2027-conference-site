import { ar } from './ar';
import { en } from './en';
import { fr } from './fr';
import type { FrenchStrings, UiStrings } from './ui';

const strings = { ar, en } satisfies Record<'ar' | 'en', UiStrings>;

/** French has only the call for papers' strings; a component that reads more than they hold takes `ar` or `en`. */
export function t(locale: 'ar' | 'en'): UiStrings;
export function t(locale: 'fr'): FrenchStrings;
export function t(locale: 'ar' | 'en' | 'fr'): UiStrings | FrenchStrings;
export function t(locale: 'ar' | 'en' | 'fr'): UiStrings | FrenchStrings {
  return locale === 'fr' ? fr : strings[locale];
}
