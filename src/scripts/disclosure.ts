// Disclosure navigation (WAI-ARIA APG "Disclosure Navigation Menu"): each group button shows or hides its list.
// Buttons toggle on click, which the browser also fires for Enter and Space. One list is open at a time;
// Esc, a click outside, or focus leaving the navigation closes it. Nothing opens on hover.
const nav = document.querySelector<HTMLElement>('[data-disclosure-nav]');
const buttons = [...(nav?.querySelectorAll<HTMLButtonElement>('button[aria-controls]') ?? [])];

function setOpen(button: HTMLButtonElement, open: boolean): void {
  button.setAttribute('aria-expanded', String(open));
  const list = document.getElementById(button.getAttribute('aria-controls') ?? '');
  if (list) list.hidden = !open;
}

const openButton = () => buttons.find((button) => button.getAttribute('aria-expanded') === 'true');

if (nav) {
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const wasOpen = button.getAttribute('aria-expanded') === 'true';
      const other = openButton();
      if (other && other !== button) setOpen(other, false);
      setOpen(button, !wasOpen);
    });
  }

  nav.addEventListener('keydown', (event) => {
    const button = openButton();
    if (event.key !== 'Escape' || !button) return;
    setOpen(button, false);
    button.focus();
  });

  // Only when focus lands on something else: a click on a non-focusable spot leaves no target, and the click
  // handler below already covers clicks outside.
  nav.addEventListener('focusout', (event) => {
    const button = openButton();
    const to = event.relatedTarget;
    if (button && to instanceof Node && !nav.contains(to)) setOpen(button, false);
  });

  document.addEventListener('click', (event) => {
    const button = openButton();
    if (button && !nav.contains(event.target as Node)) setOpen(button, false);
  });
}
