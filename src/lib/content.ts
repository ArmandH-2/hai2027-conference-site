import { getCollection } from 'astro:content';
import type {
  MetaOnlyContent,
  AttendContent,
  CallForPapersContent,
  CommitteesContent,
  ContactContent,
  DatesContent,
  HomeContent,
  PageContent,
  PartnersContent,
  SubmitContent,
  VenueContent,
} from './content-schema';
import { parityProblems } from './content-schema';
import type { Locale } from './dates';

type ContentOf = {
  home: HomeContent;
  'call-for-papers': CallForPapersContent;
  submit: SubmitContent;
  dates: DatesContent;
  program: MetaOnlyContent;
  keynotes: MetaOnlyContent;
  committees: CommitteesContent;
  partners: PartnersContent;
  venue: VenueContent;
  attend: AttendContent;
  contact: ContactContent;
};

let checked: Promise<Map<string, PageContent>> | undefined;

// Read once per build. The parity check runs here, so a page missing in one language fails the build.
function pages(): Promise<Map<string, PageContent>> {
  checked ??= getCollection('pages').then((entries) => {
    const problems = parityProblems(entries);
    if (problems.length > 0) throw new Error(`Content parity:\n${problems.join('\n')}`);
    return new Map(entries.map(({ id, data }) => [id, data]));
  });
  return checked;
}

/** `fr` has the call for papers only (PRD O2); any other French page fails the build with the message below. */
export async function pageContent<P extends keyof ContentOf>(locale: Locale, page: P): Promise<ContentOf[P]> {
  const data = (await pages()).get(`${locale}/${page}`);
  if (data?.page !== page) throw new Error(`No content file pages/${locale}/${page}.yaml`);
  return data as ContentOf[P];
}
