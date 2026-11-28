// Schemas of the page content files (src/content/pages/{ar,en}/*.yaml) and the check that the two languages
// carry the same pages and the same themes. The files are copied from the official call (v4), so the schemas
// pin the shapes and counts that copying could get wrong.
import { z } from 'astro/zod';
import { KEY_DATE_IDS } from '../config/dates';

const text = z.string().trim().min(1);

/** A real calendar day, written YYYY-MM-DD. */
export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  // Zod runs this even when the pattern failed; an unparsable string gives NaN and is rejected here too.
  .refine((iso) => {
    const time = Date.parse(`${iso}T00:00:00Z`);
    return !Number.isNaN(time) && new Date(time).toISOString().startsWith(iso);
  }, 'not a real calendar day');

const link = z.strictObject({ label: text, hash: z.string().regex(/^[a-z-]+$/).optional() });

const meta = {
  title: text,
  description: text.max(155),
  updated: isoDate,
};

const homeSchema = z.strictObject({
  page: z.literal('home'),
  ...meta,
  hero: z.strictObject({
    /** Organizers, "refereed international conference" and the patronage, in one sentence. */
    organizers: text,
    facts: z.strictObject({
      date: text,
      venue: z.strictObject({ term: text, value: text }),
      fees: text,
      languages: z.strictObject({ term: text, value: text }),
    }),
  }),
  question: z.strictObject({ heading: text, invitation: text }),
  themes: z.strictObject({ heading: text }),
  dates: z.strictObject({ heading: text, abstractLength: text, abstractLink: link }),
  attending: z.strictObject({
    heading: text,
    /** {date} is the conference days. */
    inPerson: text.includes('{date}'),
    venueLink: link,
    remote: text,
    remoteLink: link,
  }),
});

const themeSchema = z.strictObject({
  id: z.number().int().min(1).max(6),
  /** The official ordinal and title, as v4 writes it («المحور الأول: …» / "Theme 1: …"). */
  title: text,
  topics: z.array(text).min(1),
});

const callForPapersSchema = z.strictObject({
  page: z.literal('call-for-papers'),
  ...meta,
  question: text,
  themes: z
    .array(themeSchema)
    .length(6)
    .refine((themes) => themes.every((theme, index) => theme.id === index + 1), 'theme ids must run 1 to 6 in order'),
  themesNotice: text,
  objectives: z.array(text).length(6),
  conditions: z.array(text).length(6),
  abstractRules: z.array(text).length(7),
  // A tuple, so Home can read the first line (participation is free) with its type.
  fees: z.tuple([text, text, text]),
  review: z.array(text).length(2),
  publication: z.strictObject({
    /** The clause set in bold: acceptance of an abstract is not acceptance for publication. */
    caveat: text,
    caveatRest: text,
    proceedings: text,
  }),
  /** The label of every key date, by milestone id; the dates themselves are in src/config/dates.ts. */
  dateLabels: z.strictObject(Object.fromEntries(KEY_DATE_IDS.map((id) => [id, text])) as Record<(typeof KEY_DATE_IDS)[number], typeof text>),
});

export const pageSchema = z.discriminatedUnion('page', [homeSchema, callForPapersSchema]);

export type PageContent = z.infer<typeof pageSchema>;
export type HomeContent = z.infer<typeof homeSchema>;
export type CallForPapersContent = z.infer<typeof callForPapersSchema>;

const LOCALES = ['ar', 'en'] as const;

/**
 * Problems that would make the Arabic and English sites differ: a page in one language only, or themes whose
 * ids or sub-topic counts do not match. `entries` are content entries with ids such as "ar/home".
 */
export function parityProblems(entries: readonly { id: string; data: PageContent }[]): string[] {
  const problems: string[] = [];
  const byLocale = new Map<string, Map<string, PageContent>>(LOCALES.map((locale) => [locale, new Map()]));
  for (const { id, data } of entries) {
    const [locale, ...rest] = id.split('/');
    const pages = byLocale.get(locale ?? '');
    if (!pages || rest.join('/') !== data.page) {
      problems.push(`${id}: expected pages/{ar,en}/${data.page}.yaml`);
      continue;
    }
    pages.set(data.page, data);
  }

  const [ar, en] = LOCALES.map((locale) => byLocale.get(locale)!);
  for (const page of new Set([...ar!.keys(), ...en!.keys()])) {
    const [arPage, enPage] = [ar!.get(page), en!.get(page)];
    if (!arPage || !enPage) {
      problems.push(`${page}: missing in ${arPage ? 'en' : 'ar'}`);
      continue;
    }
    if (arPage.page === 'call-for-papers' && enPage.page === 'call-for-papers') {
      const shape = (data: CallForPapersContent) => data.themes.map((theme) => `${theme.id}:${theme.topics.length}`).join(' ');
      if (shape(arPage) !== shape(enPage)) {
        problems.push(`call-for-papers: themes differ (ar ${shape(arPage)}; en ${shape(enPage)})`);
      }
    }
  }
  return problems;
}
