// Beirut calendar days are the single clock for every deadline, so browsers abroad agree with the build.
const beirutDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Beirut' });

const dayNumber = (iso: string): number => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;

export function beirutToday(now: Date): string {
  return beirutDay.format(now);
}

export function daysUntil(now: Date, iso: string): number {
  return dayNumber(iso) - dayNumber(beirutToday(now));
}

export type PanelState = 'open' | 'awaiting-decision' | 'full-paper' | 'program' | 'past';

export function panelState(
  now: Date,
  m: { abstractDeadline: string; decision: string; fullPaperDeadline: string; conferenceEnd: string },
): PanelState {
  if (daysUntil(now, m.abstractDeadline) >= 0) return 'open';
  if (daysUntil(now, m.decision) >= 0) return 'awaiting-decision';
  if (daysUntil(now, m.fullPaperDeadline) >= 0) return 'full-paper';
  if (daysUntil(now, m.conferenceEnd) >= 0) return 'program';
  return 'past';
}

export function isShown(now: Date, from: string | null, until: string | null): boolean {
  return (from === null || daysUntil(now, from) <= 0) && (until === null || daysUntil(now, until) >= 0);
}

const dayAfter = (iso: string): string => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/**
 * The days on which each milestone is the next one: from the day after the previous milestone's last day
 * through its own last day. Fed to [data-show-from] and [data-show-until], so isShown marks exactly one row.
 */
export function nextWindows(dates: readonly { iso: string; end?: string }[]): { from: string | null; until: string }[] {
  return dates.map((date, index) => {
    const previous = dates[index - 1];
    return { from: previous ? dayAfter(previous.end ?? previous.iso) : null, until: date.end ?? date.iso };
  });
}
