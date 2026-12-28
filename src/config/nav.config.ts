/**
 * Navigation configuration — Centralized navigation structure
 * The links of the bar at the top of every page
 */

export interface NavItem {
  /** Navigation link URL */
  href: string;
  /** Translation key for localized label */
  labelKey: string;
  /** Optional icon name for icon-only navigation items */
  icon?: string;
  /** Whether this is an external link (opens in new tab) */
  external?: boolean;
  /** Sub-navigation items for dropdown menus */
  children?: NavItem[];
}

/** Links of the bar on the pages of the Alezias design system */
export const houseNav: NavItem[] = [
  { href: '/#brands', labelKey: 'nav.brands' },
  { href: '/#what-we-do', labelKey: 'nav.whatWeDo' },
  { href: '/#about', labelKey: 'nav.about' },
  { href: '/blog', labelKey: 'nav.blog' },
  { href: '/#contact', labelKey: 'nav.contact' },
];
