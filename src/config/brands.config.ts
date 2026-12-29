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

/** How far along each brand is, and where its button outside the site leads. The same in every language. Change a status only on the day it becomes true. */
export const BRAND_FACTS = {
  whiskerfolk: { status: 'live', visit: WHISKERFOLK_STORE },
  anangkecms: { status: 'development', visit: ANANGKECMS_REPOSITORY },
  zirqi: { status: 'opening', visit: ZIRQI_DEMO },
} as const;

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

/** The public facts of the company, the same in every language. */
export const COMPANY = {
  legalName: 'Alezias LLC',
  founder: 'Alejandro Mesías',
  founderProfile: 'https://www.linkedin.com/in/alejandro-mesias-b8312757/',
  phone: '+1 (229) 466-2099',
  phoneHref: 'tel:+12294662099',
  /** The mailing address in parts, so the page and the structured data write it from the same facts. */
  address: {
    streetAddress: '30 N Gould St Ste N',
    addressLocality: 'Sheridan',
    addressRegion: 'WY',
    postalCode: '82801',
    addressCountry: 'US',
  },
} as const;
