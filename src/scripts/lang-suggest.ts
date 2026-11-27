// Shows the English suggestion when the browser prefers English to Arabic. Nothing is stored:
// the line may come back on the next page, by design (docs/ux/sitemap-and-navigation.md).
const suggestion = document.querySelector<HTMLElement>('[data-language-suggestion]');
const preferred = navigator.languages.find((tag) => /^(en|ar)\b/i.test(tag));

if (suggestion && preferred && /^en/i.test(preferred)) {
  suggestion.hidden = false;
  suggestion.querySelector('[data-dismiss]')?.addEventListener('click', () => {
    suggestion.hidden = true;
    document.getElementById('main')?.focus();
  });
}
