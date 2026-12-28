/**
 * Closes the phone menu when a link inside it is chosen or Escape is pressed. The menu opens without a script,
 * but a link to a section of the same page would otherwise leave it open over that section.
 */
export function closeOnChoice(menu: HTMLDetailsElement): void {
  menu.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      menu.open = false;
    }
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary')?.focus();
  });
}
