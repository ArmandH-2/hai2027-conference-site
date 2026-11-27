// @ts-check
// Shows the English suggestion when the browser prefers English to Arabic. Nothing is stored: the line may come
// back on the next page, by design (docs/ux/sitemap-and-navigation.md).
// A classic script placed right after the line: the parser waits for it, so the line is shown before anything
// below the header is laid out and revealing it moves nothing (CLS budget, docs/ux/performance-budget.md).
// A block, not a module, so its names stay out of the page's global scope.
{
  const suggestion = document.querySelector('[data-language-suggestion]');
  const preferred = navigator.languages.find((tag) => /^(en|ar)\b/i.test(tag));

  if (suggestion instanceof HTMLElement && preferred && /^en/i.test(preferred)) {
    suggestion.hidden = false;
    suggestion.querySelector('[data-dismiss]')?.addEventListener('click', () => {
      suggestion.hidden = true;
      document.getElementById('main')?.focus();
    });
  }
}
