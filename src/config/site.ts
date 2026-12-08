import { milestones } from './dates';

export const site = {
  /** The two conference days. */
  conference: { start: milestones.conferenceStart, end: milestones.conferenceEnd },
  contactEmail: 'conferences@iul.edu.lb',
  /** The three coordinators' numbers, in the order of the lines in the contact content files. */
  coordinatorPhones: ['+961 3 729 531', '+961 76 041 200', '+961 81 011 202'] as const,
  registrationOpen: false,
};

/** A phone number as a link: international format, no spaces (the guard accepts nothing else, src/lib/url.ts). */
export const telHref = (phone: string): string => `tel:${phone.replaceAll(' ', '')}`;
