/**
 * The site's content pages as links: one list read by the footer, the hub
 * pages, the sitemap and the related-links blocks, so every page links to
 * every other page in its group (as Papermark's footer does).
 *
 * Only labels and paths live here, so the client-side footer stays small.
 * The page copy is in landings.ts.
 */

export type SiteLink = { label: string; href: string };

export const AUDIENCE_LINKS: SiteLink[] = [
  { label: 'Startup founders', href: '/coliving/startup-founders' },
  { label: 'AI founders', href: '/coliving/ai-founders' },
  { label: 'Software engineers', href: '/coliving/software-engineers' },
  { label: 'Crypto & web3 builders', href: '/coliving/crypto-builders' },
  { label: 'Digital nomads', href: '/coliving/digital-nomads' },
  { label: 'Content creators', href: '/coliving/content-creators' },
  { label: 'Indie hackers', href: '/coliving/indie-hackers' },
];

export const COUNTRY_LINKS: SiteLink[] = [
  { label: 'From the United States', href: '/coliving/from/united-states' },
  { label: 'From Canada', href: '/coliving/from/canada' },
  { label: 'From the United Kingdom', href: '/coliving/from/united-kingdom' },
  { label: 'From Europe', href: '/coliving/from/europe' },
];

export const COMPARE_LINKS: SiteLink[] = [
  { label: 'Roatán vs Bali', href: '/compare/roatan-vs-bali' },
  { label: 'Roatán vs Lisbon', href: '/compare/roatan-vs-lisbon' },
  { label: 'Roatán vs Medellín', href: '/compare/roatan-vs-medellin' },
  { label: 'Roatán vs Mexico City', href: '/compare/roatan-vs-mexico-city' },
  { label: 'Roatán vs Tulum', href: '/compare/roatan-vs-tulum' },
  { label: 'Roatán vs Chiang Mai', href: '/compare/roatan-vs-chiang-mai' },
  { label: 'Roatán vs Dubai', href: '/compare/roatan-vs-dubai' },
];

export const GLOSSARY_LINKS: SiteLink[] = [
  { label: 'What is coliving?', href: '/glossary/coliving' },
  { label: 'What is Próspera?', href: '/glossary/prospera' },
  { label: 'Próspera E-Residency', href: '/glossary/e-residency' },
  { label: 'Startup society', href: '/glossary/startup-society' },
  { label: 'Network state', href: '/glossary/network-state' },
  { label: 'Charter city', href: '/glossary/charter-city' },
  { label: 'Digital nomad', href: '/glossary/digital-nomad' },
];

export const GUIDE_LINKS: SiteLink[] = [
  { label: 'Coliving for founders in Próspera', href: '/blog/coliving-for-founders-in-prospera' },
  { label: 'What is Próspera?', href: '/blog/what-is-prospera' },
  { label: 'Getting to Roatán from the US & Canada', href: '/blog/how-to-get-to-roatan-from-the-us-and-canada' },
  { label: 'How to register a company in Próspera', href: '/blog/how-to-register-a-company-in-prospera' },
  { label: 'Cost of living on Roatán', href: '/blog/cost-of-living-in-roatan' },
  { label: 'Things to do on Roatán', href: '/blog/things-to-do-in-roatan' },
];

export const HUBS = {
  coliving: { label: 'All coliving guides', href: '/coliving' },
  compare: { label: 'All comparisons', href: '/compare' },
  glossary: { label: 'Glossary', href: '/glossary' },
  blog: { label: 'Blog', href: '/blog' },
} as const;
