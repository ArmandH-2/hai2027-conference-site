// Brings the build-time schedule up to today, in Beirut days whatever the visitor's time zone: the current
// submission state, the days left before the abstract deadline, and elements limited to a date range.
// Dates were formatted at build time, so this needs no month names.
import { milestones } from '../config/dates';
import type { Locale } from '../lib/dates';
import { pluralForm } from '../lib/plural';
import { daysUntil, isShown, panelState } from '../lib/schedule';

const now = new Date();
const state = panelState(now, milestones);
const locale = document.documentElement.lang as Locale;

for (const el of document.querySelectorAll<HTMLElement>('[data-panel-state]')) {
  el.hidden = el.dataset.panelState !== state;
}

for (const el of document.querySelectorAll<HTMLElement>('[data-days-until]')) {
  const days = daysUntil(now, el.dataset.daysUntil ?? '');
  if (days < 0) continue;
  if (!el.dataset.forms) throw new Error('A [data-days-until] element needs a data-forms attribute (the plural forms).');
  // The deadline day reads "Today is the last day…" rather than "0 days left".
  el.textContent = `(${days === 0 ? el.dataset.lastDay : pluralForm(locale, days, JSON.parse(el.dataset.forms))})`;
  el.hidden = false;
}

for (const el of document.querySelectorAll<HTMLElement>('[data-show-from], [data-show-until]')) {
  el.hidden = !isShown(now, el.dataset.showFrom ?? null, el.dataset.showUntil ?? null);
}
