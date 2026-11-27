// @ts-check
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
