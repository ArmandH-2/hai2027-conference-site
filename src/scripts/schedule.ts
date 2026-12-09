// Brings the build-time schedule up to today, in Beirut days whatever the visitor's time zone: the current
// submission state and elements limited to a date range. Dates were formatted at build time, so this needs no
// month names.
import { milestones } from '../config/dates';
import { isShown, panelState } from '../lib/schedule';

const now = new Date();
const state = panelState(now, milestones);

for (const el of document.querySelectorAll<HTMLElement>('[data-panel-state]')) {
  el.hidden = el.dataset.panelState !== state;
}

for (const el of document.querySelectorAll<HTMLElement>('[data-show-from], [data-show-until]')) {
  el.hidden = !isShown(now, el.dataset.showFrom ?? null, el.dataset.showUntil ?? null);
}
