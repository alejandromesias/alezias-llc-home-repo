/** Addresses of the brands outside this site. */
export const WHISKERFOLK_STORE = 'https://store.whiskerfolk.com/';
export const WHISKERFOLK_HELP =
  'https://store.whiskerfolk.com/pages/shipping-help';
export const ANANGKECMS_REPOSITORY = 'https://github.com/alezias/AnangkeCMS';
/** A store with an invented coffee brand, made to show what Zirqi builds. */
export const ZIRQI_DEMO = 'https://madrugal.zirqi.com/';

export const brandIds = [
  'alezias',
  'whiskerfolk',
  'anangkecms',
  'zirqi',
] as const;

/** The name and the page of the company and of each brand. */
export const BRANDS: Record<
  (typeof brandIds)[number],
  { name: string; path: string }
> = {
  alezias: { name: 'Alezias', path: '/' },
  whiskerfolk: { name: 'Whiskerfolk', path: '/whiskerfolk' },
  anangkecms: { name: 'AnangkeCMS', path: '/anangkecms' },
  zirqi: { name: 'Zirqi', path: '/zirqi' },
};
