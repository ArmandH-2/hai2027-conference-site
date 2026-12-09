import { milestones } from './dates';

export const site = {
  /** The two conference days. */
  conference: { start: milestones.conferenceStart, end: milestones.conferenceEnd },
  /**
   * The conference mailbox, shown in the footer and on Contact. Null until IUL confirms the address exists (PRD O1):
   * the official page lists only the coordinators' phones, and an address that bounces is worse than none.
   */
  contactEmail: null as string | null,
  /** The three coordinators' numbers, in the order of the lines in the contact content files. */
  coordinatorPhones: ['+961 3 729 531', '+961 76 041 200', '+961 81 011 202'] as const,
};

/** A phone number as a link: international format, no spaces (the guard accepts nothing else, src/lib/url.ts). */
export const telHref = (phone: string): string => `tel:${phone.replaceAll(' ', '')}`;
