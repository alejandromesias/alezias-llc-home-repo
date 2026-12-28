// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { closeOnChoice } from './phone-menu';

describe('closeOnChoice', () => {
  let menu: HTMLDetailsElement;
  let link: HTMLAnchorElement;
  let summary: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML =
      '<details open><summary>Menu</summary><nav><a href="#brands"><b>Brands</b></a></nav></details>';
    menu = document.querySelector('details')!;
    link = document.querySelector('a')!;
    summary = document.querySelector('summary')!;
    closeOnChoice(menu);
  });

  it('closes when a link, or anything inside it, is pressed', () => {
    link.firstElementChild!.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    expect(menu.open).toBe(false);
  });

  it('stays open when the space around the links is pressed', () => {
    document
      .querySelector('nav')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(menu.open).toBe(true);
  });

  it('closes on Escape and gives the focus back to its button', () => {
    link.focus();
    link.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(summary);
  });

  it('ignores the other keys', () => {
    link.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(menu.open).toBe(true);
  });

  it('leaves the focus alone when Escape is pressed on a closed menu', () => {
    menu.open = false;
    link.focus();
    link.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(document.activeElement).toBe(link);
  });
});
