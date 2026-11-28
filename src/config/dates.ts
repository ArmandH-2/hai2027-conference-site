/**
 * The conference milestones (v4 §dates), as Beirut calendar days. The one source for every date the site shows
 * or computes with: the browser schedule script imports it too, which a content file could not serve.
 */
export const milestones = {
  abstractDeadline: '2027-01-12',
  decision: '2027-01-25',
  fullPaperDeadline: '2027-03-01',
  programPublished: '2027-03-11',
  conferenceStart: '2027-03-18',
  conferenceEnd: '2027-03-19',
} as const;

/** The milestones in the order the key-dates table lists them (v4 §dates). Their labels live in the content files. */
export const keyDates = [
  { id: 'abstract-deadline', iso: milestones.abstractDeadline },
  { id: 'decision', iso: milestones.decision },
  { id: 'full-paper-deadline', iso: milestones.fullPaperDeadline },
  { id: 'program', iso: milestones.programPublished },
  { id: 'conference', iso: milestones.conferenceStart, end: milestones.conferenceEnd },
] as const satisfies readonly { id: string; iso: string; end?: string }[];

export type KeyDateId = (typeof keyDates)[number]['id'];
export const KEY_DATE_IDS = keyDates.map(({ id }) => id) as [KeyDateId, ...KeyDateId[]];
