import type { PageId } from '../lib/routes';
import type { PanelState } from '../lib/schedule';

/** One string per plural category, with `{n}` for the count. `other` is the fallback every language needs. */
export type Plural = { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>;

/**
 * Every fixed UI string, once per locale. Placeholders in braces ({date}, {domain}, {n}) are filled by components;
 * dates themselves come from the content files, never from here.
 */
export interface UiStrings {
  skip: { toContent: string };
  brand: {
    /** The conference title, shown beside the mark from 768 px and always part of the home link's name. */
    title: string;
    /** The official subtitle; the full title is the title, a colon, then this. */
    subtitle: string;
    /** Alt text of the IUL seal. */
    sealAlt: string;
  };
  lang: {
    groupLabel: string;
    ar: string;
    en: string;
    fr: string;
    /** Shown on Arabic pages only, written in English on purpose (lang="en" on the link). */
    suggestEnglish: string;
    /** Text of the button that hides the suggestion. */
    dismissSuggestion: string;
  };
  nav: {
    label: string;
    groups: { about: string; attend: string };
    /** Short labels for the navigation bar and menu. */
    links: Record<PageId, string>;
    remote: string;
  };
  menu: { open: string; close: string };
  /** Full page titles, used by the footer sitemap and as page headings. */
  pages: Record<PageId, string>;
  footer: {
    /** {title} is the full conference title with its subtitle, {dates} the formatted dates. */
    aboutTitle: string;
    aboutPlace: string;
    siteMap: string;
    contact: string;
    /** The conference's Arabic tagline. Rendered on Arabic pages only; the English value exists for key parity. */
    tagline: string;
    copyright: string;
    frenchCall: string;
  };
  submit: {
    action: string;
    readCall: string;
    reminderLabel: string;
    /** {domain} is the host of the active submission system. */
    securityNote: string;
  };
  /** The closing lines of the printed call (docs/ux/print.md), each followed by the address. */
  print: { submitAt: string; website: string };
  /** Status sentence per state. {date} is the milestone date; `awaiting-decision` also takes {decision}. */
  status: Record<PanelState, string>;
  /** Label of the next milestone per state. Only `open` is shown today (the sticky bar); `program` is a link; the rest are for the Dates page (milestone 3). */
  panel: Record<PanelState, string>;
  dates: {
    columns: { date: string; event: string };
    next: string;
    daysLeft: Plural;
    lastDay: string;
  };
  tba: {
    /** {date} is the publication date. */
    program: string;
    keynotes: string;
    fullPaper: string;
    registration: string;
  };
  /** {date} is the date of the content file. */
  updated: { label: string };
  /** Label of the in-page contents list on long pages. */
  onThisPage: string;
  /** Under a link to a Microsoft form that collects personal data (Submit, Register to attend). */
  privacy: { formNote: string; policyLink: string };
  /** The 404 page shows both languages, Arabic first. */
  notFound: { message: string };
}

/**
 * The strings of the French call for papers, the only page in French (PRD O2). Its header and footer speak English
 * (they are the English site's), and it has no menu, Submit page or other pages, so it needs only these.
 * Where the official French page words something (the deadlines, the button), the string is that wording.
 */
export interface FrenchStrings {
  pages: Pick<UiStrings['pages'], 'call-for-papers'>;
  submit: Pick<UiStrings['submit'], 'action'>;
  print: UiStrings['print'];
  status: UiStrings['status'];
  panel: UiStrings['panel'];
  dates: UiStrings['dates'];
  updated: UiStrings['updated'];
  onThisPage: UiStrings['onThisPage'];
}
