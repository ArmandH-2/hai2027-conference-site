// Call for papers: every theme starts open, so the whole call reads without JavaScript and wide screens show it as
// open sections. Below 960 px the list is long, so the themes fold, except the one the address points to (or the
// first). They sit far below the first screen there, so folding them moves nothing in view.
const themes = [...document.querySelectorAll<HTMLDetailsElement>('details[data-theme]')];
const phone = window.matchMedia('(max-width: 959.98px)');

const openFor = (hash: string) => {
  const target = themes.find((details) => details.parentElement && `#${details.parentElement.id}` === hash);
  if (target) target.open = true;
  return target;
};

if (phone.matches && themes.length > 0) {
  const target = openFor(location.hash);
  for (const details of themes) details.open = details === (target ?? themes[0]);
  // Only on a fresh visit: coming back (history, reload) the browser restores the reader's own place.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'navigate') target?.parentElement?.scrollIntoView();
}

// Printing shows every theme (docs/ux/print.md). The print stylesheet opens them where the browser supports
// ::details-content; this covers the others, and folds back afterwards what the reader had folded.
let folded: HTMLDetailsElement[] = [];
window.addEventListener('beforeprint', () => {
  folded = themes.filter((details) => !details.open);
  for (const details of folded) details.open = true;
});
window.addEventListener('afterprint', () => {
  for (const details of folded) details.open = false;
  folded = [];
});

// A link to a theme from inside the page opens it at any width.
window.addEventListener('hashchange', () => openFor(location.hash)?.parentElement?.scrollIntoView());
