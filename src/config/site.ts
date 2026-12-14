import { milestones } from './dates';

export const site = {
  /** The two conference days. */
  conference: { start: milestones.conferenceStart, end: milestones.conferenceEnd },
  /**
   * The conference mailbox, shown in the footer and on Contact. IUL published it as the address for enquiries on
   * 12 Dec 2026 (PRD O1); set it back to null if it ever stops being read, since an address that bounces is worse
   * than none.
   */
  contactEmail: 'conferences@iul.edu.lb' as string | null,
  /** The three coordinators' numbers, in the order of the lines in the contact content files. */
  coordinatorPhones: ['+961 3 729 531', '+961 76 041 200', '+961 81 011 202'] as const,
};

/** A phone number as a link: international format, no spaces (the guard accepts nothing else, src/lib/url.ts). */
export const telHref = (phone: string): string => `tel:${phone.replaceAll(' ', '')}`;
