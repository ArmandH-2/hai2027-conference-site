// On a page with a submission block (Home), the sticky bar keeps out of the way while the block is on screen or
// still below it, so a phone never shows two submit objects at once. Without JavaScript the bar always shows.
const bar = document.querySelector<HTMLElement>('[data-submit-bar]');
const block = document.querySelector('[data-submission-block]');

if (bar && block) {
  const update = (rect: DOMRectReadOnly, onScreen: boolean) => {
    bar.toggleAttribute('data-block-ahead', onScreen || rect.top > 0);
  };
  // Decide at once instead of waiting for the observer's first report.
  const rect = block.getBoundingClientRect();
  update(rect, rect.bottom > 0);
  new IntersectionObserver(([entry]) => {
    if (entry) update(entry.boundingClientRect, entry.isIntersecting);
  }).observe(block);
}
