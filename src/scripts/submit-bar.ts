// The sticky bar keeps out of the way of a submission block on the page, so a phone never shows two submit
// objects at once. A `lead` block (Home) holds the bar back until it has scrolled away; an `end` block (the
// call for papers' closing call to action) hides it only while on screen. Without JavaScript the bar always shows.
const bar = document.querySelector<HTMLElement>('[data-submit-bar]');
const block = document.querySelector<HTMLElement>('[data-submission-block]');

if (bar && block) {
  const lead = block.dataset.submissionBlock === 'lead';
  const update = (rect: DOMRectReadOnly, onScreen: boolean) => {
    bar.toggleAttribute('data-block-ahead', onScreen || (lead && rect.top > 0));
  };
  // Decide at once instead of waiting for the observer's first report.
  const rect = block.getBoundingClientRect();
  update(rect, rect.bottom > 0 && rect.top < window.innerHeight);
  new IntersectionObserver(([entry]) => {
    if (entry) update(entry.boundingClientRect, entry.isIntersecting);
  }).observe(block);
}
