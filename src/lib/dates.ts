export type Locale = 'ar' | 'en' | 'fr';

const levantine = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const standard = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const intlFormats = {
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  fr: new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
};

function parseIso(iso: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (match) {
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const check = new Date(Date.UTC(year, month - 1, day));
    // Date.UTC rolls 30 February over to March, so a changed month means the date was not real.
    if (check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day) {
      return { year, month, day };
    }
  }
  throw new Error(`Invalid ISO date: ${iso}`);
}

/** A no-break space binds the day to its month, so a line never ends on a bare day number ("12 / January"). */
const NBSP = '\u00A0';

export function formatDate(locale: Locale, iso: string): string {
  const { year, month, day } = parseIso(iso);
  if (locale === 'ar') return `${day}${NBSP}${levantine[month - 1]} (${standard[month - 1]}) ${year}`;
  const text = intlFormats[locale].format(Date.UTC(year, month - 1, day));
  return (locale === 'fr' ? text.replace(/^1 /, '1er ') : text).replace(' ', NBSP);
}

/** How running text joins two consecutive days ("on 17 and 18 March"); Arabic always writes them this way. */
const pairJoiners: Record<Locale, string> = { ar: ' و', en: ' and ', fr: ' et ' };

/**
 * A range within one month. `span` is the compact form for facts and tables ("17–18 March 2027"); `pair` names two
 * consecutive days the way the official call's sentences do ("17 and 18 March 2027").
 */
export function formatDateRange(locale: Locale, startIso: string, endIso: string, style: 'span' | 'pair' = 'span'): string {
  const start = parseIso(startIso);
  const end = parseIso(endIso);
  if (start.year !== end.year || start.month !== end.month || start.day > end.day) {
    throw new Error(`Range must be within one month, in order: ${startIso} to ${endIso}`);
  }
  if (style === 'pair' && end.day !== start.day + 1) {
    throw new Error(`A pair must be two consecutive days: ${startIso} to ${endIso}`);
  }
  // The start date is only its day number; the shared month and year come from the end date.
  const startDay = formatDate(locale, startIso).split(/\s/)[0];
  const joiner = style === 'pair' || locale === 'ar' ? pairJoiners[locale] : '–';
  return `${startDay}${joiner}${formatDate(locale, endIso)}`;
}
