import { milestones } from './dates';
import { links } from './links';

export const site = {
  submission: { system: 'forms' as 'forms' | 'cmt' },
  /** The two conference days. */
  conference: { start: milestones.conferenceStart, end: milestones.conferenceEnd },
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
