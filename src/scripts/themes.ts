// Call for papers: every theme starts open, so the whole call reads without JavaScript and wide screens show it as
// open sections. Below 960 px the list is long, so the themes fold, except the one the address points to (or the
// first). They sit far below the first screen there, so folding them moves nothing in view. Folded, they open one at
// a time, as on Home: the shared name makes the browser close the open theme when another opens. The name is set
// here, not in the markup, because the browser would otherwise close all but the first of the open themes on wide
// screens and without JavaScript.
const themes = [...document.querySelectorAll<HTMLDetailsElement>('details[data-theme]')];
const phone = window.matchMedia('(max-width: 959.98px)');

const openFor = (hash: string) => {
  const target = themes.find((details) => details.parentElement && `#${details.parentElement.id}` === hash);
  if (target) target.open = true;
  return target;
};

if (phone.matches && themes.length > 0) {
  const target = openFor(location.hash);
  for (const details of themes) {
    details.open = details === (target ?? themes[0]);
    details.name = 'themes';
  }
  // Only on a fresh visit: coming back (history, reload) the browser restores the reader's own place.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'navigate') target?.parentElement?.scrollIntoView();
}

// Printing shows every theme (docs/ux/print.md). The print stylesheet opens them where the browser supports
// ::details-content; this covers the others, and folds back afterwards what the reader had folded.
let folded: HTMLDetailsElement[] = [];
// The shared name comes off while printing, or opening each theme would close the one before it.
let grouped = '';
window.addEventListener('beforeprint', () => {
  grouped = themes[0]?.name ?? '';
  for (const details of themes) details.name = '';
  folded = themes.filter((details) => !details.open);
  for (const details of folded) details.open = true;
});
window.addEventListener('afterprint', () => {
  for (const details of folded) details.open = false;
  for (const details of themes) details.name = grouped;
  folded = [];
});

// A link to a theme from inside the page opens it at any width.
window.addEventListener('hashchange', () => openFor(location.hash)?.parentElement?.scrollIntoView());

// Opening a theme closes the open one, here and on Home. When the closed theme sat above, the heading the reader just
// clicked would jump up by its height, off the screen on a phone; this puts the heading back where it was, before
// the frame is drawn, and again when the toggle events arrive, in case layout was still settling. Keyboard
// activation of a summary fires the same click.
for (const list of document.querySelectorAll<HTMLElement>('.theme-list')) {
  let held: { summary: Element; top: number } | null = null;
  const restore = () => {
    if (!held) return;
    const shift = held.summary.getBoundingClientRect().top - held.top;
    if (shift !== 0) window.scrollBy({ top: shift, behavior: 'instant' });
  };
  list.addEventListener('click', (event) => {
    const summary = (event.target as Element).closest('summary');
    if (!summary) return;
    held = { summary, top: summary.getBoundingClientRect().top };
    requestAnimationFrame(restore);
  });
  // toggle does not bubble, so listen in the capture phase. The first one ends the hold, so a theme opened later in
  // another way (a link to it, printing) never scrolls the page.
  list.addEventListener(
    'toggle',
    () => {
      restore();
      held = null;
    },
    true,
  );
}
