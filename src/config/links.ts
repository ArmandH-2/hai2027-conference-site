import { assertAllowedUrls } from '../lib/url.ts';

/** Every external host the site may link to. Anything else fails the build. */
export const ALLOWED_HOSTS = [
  'iul.edu.lb',
  'forms.cloud.microsoft',
  'forms.office.com',
  'cmt3.research.microsoft.com',
  'privacy.microsoft.com',
  'www.openstreetmap.org',
  'maps.google.com',
] as const;

export const links = {
  submissionForms: 'https://forms.cloud.microsoft/r/qVSQvsQJGm',
  submissionCmt: null as string | null,
  attendeeForm: null as string | null,
  microsoftPrivacy: 'https://privacy.microsoft.com/privacystatement',
  venueMap:
    'https://www.openstreetmap.org/search?query=Islamic%20University%20of%20Lebanon%20Wardaniyeh',
  iul: 'https://iul.edu.lb/',
};

assertAllowedUrls(links, ALLOWED_HOSTS);
