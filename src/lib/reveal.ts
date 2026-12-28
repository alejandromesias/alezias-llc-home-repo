/**
 * The scroll reveal. The stylesheet ("Things arrive" in house.css) fades every block in on the first paint. This
 * holds the blocks that are still below the screen, faint and a little low, and brings each one in as it is
 * reached. What is on the first screen is left to the stylesheet, so nothing is drawn twice. Without scripts, or
 * with reduced motion, nothing is held back.
 */

/**
 * The blocks: an opening's words and its picture, a section's heading and then each piece of its grid, and the
 * same parts of the pages that have no sections. The stylesheet lists the same ones.
 */
export const BLOCKS = [
  '.alz-hero__text',
  '.head__in',
  '.alz-hero__picture',
  '.alz-section > .alz-wrap > *:not(.alz-peek):not(.alz-grid)',
  '.alz-section > .alz-wrap > .alz-grid:not(.alz-peek) > *',
  '.brands__heading',
  '.alz-stack__body',
  '.posts__in > *',
  '.screenshot',
  '.body > *',
  '.band__in',
].join(', ');

/** A block arrives once its top is this share of the screen above the bottom edge, where it can be seen. */
export const LINE = 15;
/** On a slow scroll it arrives this long after it entered, so nothing rests faded at the edge. */
export const LINGER_MS = 350;
/** The wait between two blocks that come in together, such as a heading and its grid. */
export const STAGGER_MS = 100;

/** Everything above the line counts as in view, so a block a jump has passed is reported too. */
const ABOVE = '99999px 0px';

/** Where the element's place in the page starts. The box it is drawn in is lower until it has arrived. */
function pageTop(el: HTMLElement): number {
  const parent = el.offsetParent;
  return el.offsetTop + (parent instanceof HTMLElement ? pageTop(parent) : 0);
}

/** Prepares the blocks below the screen and brings each one in once. */
export function initReveal(root: ParentNode = document): void {
  if (
    typeof IntersectionObserver === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;

  const below = [...root.querySelectorAll<HTMLElement>(BLOCKS)].filter(
    (el) => pageTop(el) - window.scrollY >= window.innerHeight,
  );
  // The page is on its way to what the address names, such as a section of the home page: it stays where it is.
  const named = document.getElementById(window.location.hash.slice(1));
  const waiting = below.filter((el) => !named?.contains(el));

  const timers = new Map<Element, number>();

  const show = (elements: HTMLElement[]): void => {
    let place = 0;
    for (const el of elements) {
      line.unobserve(el);
      edge.unobserve(el);
      window.clearTimeout(timers.get(el));
      if (el.dataset.revealState !== 'waiting') continue;
      if (el.getBoundingClientRect().bottom < 0) {
        el.dataset.revealState = 'done';
        continue;
      }
      el.style.setProperty('--reveal-delay', `${place * STAGGER_MS}ms`);
      place += 1;
      el.dataset.revealState = 'showing';
    }
  };

  const line = new IntersectionObserver(
    (entries) =>
      show(
        entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target as HTMLElement),
      ),
    { rootMargin: `${ABOVE} -${LINE}% 0px` },
  );
  const edge = new IntersectionObserver(
    (entries) => {
      const entered: HTMLElement[] = [];
      for (const { target, isIntersecting } of entries) {
        window.clearTimeout(timers.get(target));
        if (isIntersecting) entered.push(target as HTMLElement);
      }
      if (entered.length === 0) return;
      const timer = window.setTimeout(() => show(entered), LINGER_MS);
      for (const el of entered) timers.set(el, timer);
    },
    { rootMargin: `${ABOVE} 0px 0px` },
  );

  for (const el of waiting) {
    el.dataset.revealState = 'waiting';
    el.addEventListener('animationend', (event) => {
      if (event.target !== el || event.animationName !== 'alz-arrive') return;
      el.dataset.revealState = 'done';
    });
    line.observe(el);
    edge.observe(el);
  }
}
