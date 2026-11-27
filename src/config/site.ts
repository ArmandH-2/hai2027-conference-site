import { links } from './links';

export const site = {
  submission: { system: 'forms' as 'forms' | 'cmt' },
  /** The two conference days; the footer shows them until the dates content file replaces this. */
  conference: { start: '2027-03-18', end: '2027-03-19' },
  contactEmail: 'conferences@iul.edu.lb',
  phone: null as string | null,
  registrationOpen: false,
};

/** URL authors are sent to; the active system is switched in one place (site.submission.system). */
export function submissionUrl(
  cfg: { submission: { system: 'forms' | 'cmt' } } = site,
  l: { submissionForms: string; submissionCmt: string | null } = links,
): string {
  if (cfg.submission.system === 'forms') return l.submissionForms;
  if (l.submissionCmt === null) {
    throw new Error("submission.system is 'cmt' but links.submissionCmt is not set");
  }
  return l.submissionCmt;
}
