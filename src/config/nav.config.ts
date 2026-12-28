/**
 * Navigation configuration — Centralized navigation structure
 * Defines main navigation links and footer sections
 * Used by Header and Footer components for consistent navigation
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

/** Main navigation items for header */
export const mainNav: NavItem[] = [
  { href: '/', labelKey: 'nav.home' },
  { href: '/about', labelKey: 'nav.about' },
  { href: '/services', labelKey: 'nav.services' },
  { href: '/pricing', labelKey: 'nav.pricing' },
  { href: '/blog', labelKey: 'nav.blog' },
  { href: '/contact', labelKey: 'nav.contact' },
] as const;

/** Links of the bar on the pages of the Alezias design system */
export interface HouseNavItem extends NavItem {
  /** The page exists only in English, so every language links to that one. */
  englishOnly?: boolean;
}

export const houseNav: HouseNavItem[] = [
  { href: '/#brands', labelKey: 'nav.brands' },
  { href: '/#what-we-do', labelKey: 'nav.whatWeDo' },
  { href: '/#about', labelKey: 'nav.about' },
  { href: '/blog', labelKey: 'nav.blog', englishOnly: true },
  { href: '/#contact', labelKey: 'nav.contact' },
];

/** Footer navigation grouped by section */
export const footerNav = {
  /** Product and service links */
  product: [
    { href: '/services', labelKey: 'nav.services' },
    { href: '/pricing', labelKey: 'nav.pricing' },
  ] as const,
  /** Legal pages and terms */
  legal: [
    { href: '/privacy', labelKey: 'footer.privacy' },
    { href: '/terms', labelKey: 'footer.terms' },
  ] as const,
  /** Social media and contact links */
  social: [
    {
      href: 'https://github.com/alejandromesias/alezias-llc-home-repo',
      labelKey: 'footer.github',
    },
  ] as const,
} as const;
