import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Providers } from './_components/Providers';
import { KEYWORDS, OG_IMAGE, OG_IMAGE_ALT, ROUTES, SITE_NAME, SITE_ORIGIN } from '@/seo/site';
import '../tailwind.css';
import '../styles.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: ROUTES.landing.title, template: '%s' },
  description: ROUTES.landing.description,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_ORIGIN }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: { telephone: false, email: false, address: false },
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: SITE_NAME },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    alternateLocale: ['en_CA', 'en_GB'],
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_IMAGE_ALT, type: 'image/jpeg' }],
  },
  twitter: { card: 'summary_large_image', images: [{ url: OG_IMAGE, alt: OG_IMAGE_ALT }] },
  other: {
    'mobile-web-app-capable': 'yes',
    // Location, for local and regional search.
    'geo.region': 'HN-IB',
    'geo.placename': 'Próspera, Roatán, Honduras',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#EA5404',
};

/**
 * Analytics, inline in <head> exactly as index.html had them, so they run
 * before the app on every entry page.
 *
 * GA4 everywhere. Clarity and the Meta Pixel only when the visit starts on a
 * marketing page: a session that opens on the member app or admin would hand
 * session recordings of personal data to Microsoft and page URLs to Meta.
 * Decided once, on the first path — a visitor who signs in later keeps the
 * tags, which is why AppShell also masks itself for Clarity.
 *
 * Client-side navigation only fires the first pageview automatically: GA4's
 * Enhanced Measurement follows History changes, Clarity follows the SPA on its
 * own, the Pixel does not.
 */
const ANALYTICS = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-R8TK8WED2W');
window.__bnPrivatePath = /^\\/(admin|account|users|security|profile|community|resources|pass)(\\/|$)/.test(location.pathname);
if (!window.__bnPrivatePath) {
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "xp88r9umx0");
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '1588924822748945');
  fbq('track', 'PageView');
}
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-R8TK8WED2W" />
        <script dangerouslySetInnerHTML={{ __html: ANALYTICS }} />
      </head>
      <body>
        {/* Meta Pixel no-JS fallback. */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            alt=""
            src="https://www.facebook.com/tr?id=1588924822748945&ev=PageView&noscript=1"
          />
        </noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
