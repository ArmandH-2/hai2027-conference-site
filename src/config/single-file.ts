// The single-file fallback (ADR 0006, PRD D10): one self-contained HTML file per language, uploaded through the
// WordPress media library while the /conferences/hai2027/ folder does not exist yet.
import type { SiteLocale } from '../lib/routes';

/**
 * The media folder WordPress files the upload into: it is named after the month of the upload. Uploading in a later
 * month means a later folder, so this changes first (docs/runbooks/fallback-upload.md).
 */
export const SINGLE_FILE_FOLDER = 'https://iul.edu.lb/wp-content/uploads/2026/12/';

export function singleFileName(locale: SiteLocale): string {
  return `hai2027-${locale}.html`;
}

/** Where the file is served once uploaded: its canonical URL. */
export function singleFileUrl(locale: SiteLocale): string {
  return new URL(singleFileName(locale), SINGLE_FILE_FOLDER).href;
}

/** A link to the other language's file, which sits in the same folder, optionally to one of its sections. */
export const SIBLING_FILE_LINK = /^hai2027-(?:ar|en)\.html(?:#[\w-]+)?$/;
