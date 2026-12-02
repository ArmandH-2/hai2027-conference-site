import { getCollection } from 'astro:content';
import type {
  MetaOnlyContent,
  AttendContent,
  CallForPapersContent,
  CommitteesContent,
  DatesContent,
  HomeContent,
  PageContent,
  PartnersContent,
  SubmitContent,
  VenueContent,
} from './content-schema';
import { parityProblems } from './content-schema';
import type { SiteLocale } from './routes';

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
  contact: MetaOnlyContent;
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

export async function pageContent<P extends keyof ContentOf>(locale: SiteLocale, page: P): Promise<ContentOf[P]> {
  const data = (await pages()).get(`${locale}/${page}`);
  if (data?.page !== page) throw new Error(`No content file pages/${locale}/${page}.yaml`);
  return data as ContentOf[P];
}
