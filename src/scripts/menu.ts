// The menu dialog below 1140 px. showModal() makes the rest of the page inert, keeps focus inside and closes on
// Esc. On close, focus goes back to the Menu button.
const dialog = document.querySelector<HTMLDialogElement>('[data-menu-dialog]');
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-open]');
const fallback = document.querySelector<HTMLElement>('[data-menu-fallback]');

if (dialog && menuButton && fallback) {
  // The no-JavaScript link to the footer site map gives way to the real button.
  fallback.hidden = true;
  menuButton.hidden = false;

  menuButton.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-menu-close]')?.addEventListener('click', () => dialog.close());
  // The panel fills the dialog box, so a click that targets the dialog itself landed on the backdrop.
  // A link inside the dialog closes it too: a same-page anchor such as #remote would otherwise scroll behind the open modal.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || (event.target as Element).closest('a')) dialog.close();
  });
  dialog.addEventListener('close', () => menuButton.focus());
}
