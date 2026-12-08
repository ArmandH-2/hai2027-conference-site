// Schemas of the page content files (src/content/pages/{ar,en}/*.yaml, plus fr/call-for-papers.yaml) and the check
// that the languages carry the same pages and the same themes. The files are copied from the administration's
// official conference page, so the schemas pin the shapes and counts that copying could get wrong.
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

const section = z.strictObject({ heading: text });

const callForPapersSchema = z.strictObject({
  page: z.literal('call-for-papers'),
  ...meta,
  /** One line under the H1: {date} is the conference days, {deadline} the abstract deadline. */
  summary: text.includes('{date}').includes('{deadline}'),
  invitation: z.strictObject({ heading: text, paragraphs: z.array(text).length(3) }),
  preamble: z.strictObject({ heading: text, paragraphs: z.array(text).length(3) }),
  /**
   * Al-Mutanabbi's verse: the two hemistichs in Arabic, then the English translation (English page only). The official
   * French section has no verse, so the French page has none.
   */
  verse: z.strictObject({ hemistichs: z.tuple([text, text]), translation: text.optional(), attribution: text }).optional(),
  headings: z.strictObject({
    question: text,
    objectives: text,
    themes: text,
    conditions: text,
    abstract: text,
    fees: text,
    feesList: text,
    review: text,
  }),
  /** Label of the text link from the closing call to action to the Submit page; the French page has no Submit page. */
  submitPageLink: text.optional(),
  question: text,
  themes: z
    .array(themeSchema)
    .length(6)
    .refine((themes) => themes.every((theme, index) => theme.id === index + 1), 'theme ids must run 1 to 6 in order'),
  themesNotice: text,
  objectives: z.array(text).length(6),
  /** Each condition opens with its legal number as its own text («المادة الأولى.» / "Article 1."). */
  conditions: z.array(z.strictObject({ article: text, text })).length(6),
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
  /** Only the French page, which has no Key dates page of its own: the heading and the note under the table. */
  datesSection: z.strictObject({ heading: text, note: text }).optional(),
});

const submitSchema = z.strictObject({
  page: z.literal('submit'),
  ...meta,
  heading: text,
  /** The items come from the call's abstract requirements. */
  before: section,
  steps: z.strictObject({
    heading: text,
    /** The exact sequence on Microsoft CMT, as the official page gives it. */
    cmt: z.array(text).length(5),
  }),
  data: section,
  fullPaper: section,
  /** Microsoft's own English wording, required because the conference uses CMT; shown in English on both languages. */
  cmtAcknowledgment: z.strictObject({ heading: text, text }),
});

const datesSchema = z.strictObject({
  page: z.literal('dates'),
  ...meta,
  intro: text,
  note: text,
});

/** Pages whose copy is all in the UI strings and config today (the to-be-announced states). */
const metaOnlySchema = z.strictObject({
  page: z.enum(['program', 'keynotes']),
  ...meta,
});

const contactSchema = z.strictObject({
  page: z.literal('contact'),
  ...meta,
  heading: text,
  /**
   * The coordinators as the official page lists them, each line up to its phone number, which follows from
   * site.coordinatorPhones (src/config/site.ts) in the same order.
   */
  coordinators: z.array(text).length(3),
});

const committeesSchema = z.strictObject({
  page: z.literal('committees'),
  ...meta,
  supreme: z.strictObject({
    heading: text,
    columns: z.strictObject({ role: text, name: text }),
    members: z.array(z.strictObject({ role: text, name: text })).length(10),
  }),
  scientific: z.strictObject({ heading: text, text }),
});

const partnersSchema = z.strictObject({
  page: z.literal('partners'),
  ...meta,
  paragraphs: z.array(text).length(3),
});

const venueSchema = z.strictObject({
  page: z.literal('venue'),
  ...meta,
  venue: section,
  gettingThere: z.strictObject({ heading: text, mapLink: text }),
  remote: z.strictObject({ heading: text, text }),
  travel: section,
});

const attendSchema = z.strictObject({
  page: z.literal('attend'),
  ...meta,
  /** Who registers here, and that authors do not. */
  who: text,
  action: text,
  /** What happens on the day; given by the organizers with the form. */
  onTheDay: text.optional(),
});

export const pageSchema = z.discriminatedUnion('page', [
  homeSchema,
  callForPapersSchema,
  submitSchema,
  datesSchema,
  metaOnlySchema,
  contactSchema,
  committeesSchema,
  partnersSchema,
  venueSchema,
  attendSchema,
]);

export type PageContent = z.infer<typeof pageSchema>;
export type HomeContent = z.infer<typeof homeSchema>;
export type CallForPapersContent = z.infer<typeof callForPapersSchema>;
export type SubmitContent = z.infer<typeof submitSchema>;
export type DatesContent = z.infer<typeof datesSchema>;
export type MetaOnlyContent = z.infer<typeof metaOnlySchema>;
export type ContactContent = z.infer<typeof contactSchema>;
export type CommitteesContent = z.infer<typeof committeesSchema>;
export type PartnersContent = z.infer<typeof partnersSchema>;
export type VenueContent = z.infer<typeof venueSchema>;
export type AttendContent = z.infer<typeof attendSchema>;

const LOCALES = ['ar', 'en'] as const;
/** French exists only as the call for papers (PRD O2). */
const FRENCH_PAGE = 'call-for-papers';

const themeShape = (data: CallForPapersContent) => data.themes.map((theme) => `${theme.id}:${theme.topics.length}`).join(' ');

/**
 * Problems that would make the languages differ: a page in one language only, or themes whose ids or sub-topic
 * counts do not match. `entries` are content entries with ids such as "ar/home". French is held to the Arabic
 * themes, since it has no other page to compare.
 */
export function parityProblems(entries: readonly { id: string; data: PageContent }[]): string[] {
  const problems: string[] = [];
  const byLocale = new Map<string, Map<string, PageContent>>([...LOCALES, 'fr'].map((locale) => [locale, new Map()]));
  for (const { id, data } of entries) {
    const [locale, ...rest] = id.split('/');
    const pages = byLocale.get(locale ?? '');
    if (!pages || rest.join('/') !== data.page || (locale === 'fr' && data.page !== FRENCH_PAGE)) {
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
      if (themeShape(arPage) !== themeShape(enPage)) {
        problems.push(`call-for-papers: themes differ (ar ${themeShape(arPage)}; en ${themeShape(enPage)})`);
      }
    }
  }

  const [arCall, frCall] = [ar!.get(FRENCH_PAGE), byLocale.get('fr')!.get(FRENCH_PAGE)];
  if (arCall?.page === 'call-for-papers' && frCall?.page === 'call-for-papers' && themeShape(arCall) !== themeShape(frCall)) {
    problems.push(`call-for-papers: themes differ (ar ${themeShape(arCall)}; fr ${themeShape(frCall)})`);
  }
  return problems;
}
