import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { Providers } from './_components/Providers';
import { ConsentBanner } from './_components/ConsentBanner';
import { KEYWORDS, OG_IMAGE, OG_IMAGE_ALT, ROUTES, SITE_NAME, SITE_ORIGIN } from '@/seo/site';
import '../tailwind.css';
import '../styles.css';
import { C } from '@/design/tokens';

/** Inter, self-hosted by Next at build time, so every visitor gets the same
 * face instead of whatever their system has (see design.md). */
const inter = Inter({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-inter' });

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
  themeColor: C.brown,
};

/**
 * Analytics, inline in <head> so they run before the app on every entry page,
 * behind the visitor's cookie choice.
 *
 * The choice is stored in localStorage ("bn_consent": granted | denied). With
 * no choice yet, the default depends on where the visitor is: proxy.ts sets
 * the "bn_region" cookie to "optin" for the EU, EEA, UK, Switzerland and
 * Quebec, where tracking needs a yes first, and to "optout" elsewhere, where
 * it runs until the visitor declines. The banner (ConsentBanner) asks either
 * way and calls window.bnSetConsent.
 *
 * GA4 runs in Consent Mode v2, so it always loads and sends only cookieless
 * pings until consent is granted. Clarity and the Meta Pixel load only once
 * consent is granted, and only when the visit starts on a marketing page: a
 * session that opens on the member app or admin would hand session recordings
 * of personal data to Microsoft and page URLs to Meta. AppShell also masks
 * itself for Clarity.
 *
 * Client-side navigation only fires the first pageview automatically: GA4's
 * Enhanced Measurement follows History changes, Clarity follows the SPA on its
 * own, the Pixel does not.
 */
const ANALYTICS = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
(function(){
  var stored = null;
  try { stored = localStorage.getItem('bn_consent'); } catch (e) {}
  var optIn = /(?:^|; )bn_region=optin(?:;|$)/.test(document.cookie);
  var granted = stored ? stored === 'granted' : !optIn;
  var state = function (on) { var v = on ? 'granted' : 'denied'; return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v }; };
  gtag('consent', 'default', Object.assign(state(granted), { wait_for_update: 500 }));
  gtag('js', new Date());
  window.__bnPrivatePath = /^\\/(admin|account|users|security|profile|community|resources|pass)(\\/|$)/.test(location.pathname);
  // Pages whose address carries a secret: a password-setup or reset token, an
  // email-verification token, or a member pass code (which opens doors). GA
  // would record the full URL, token included, so it is not configured on a
  // visit that starts on one of these or anywhere in the member app/admin.
  var secretPath = /^\\/(setup-password|reset-password|verify-email|admin-login)(\\/|$)/.test(location.pathname);
  if (!window.__bnPrivatePath && !secretPath) gtag('config', 'G-R8TK8WED2W');
  var loaded = false;
  function loadTrackers() {
    if (loaded || window.__bnPrivatePath) return;
    loaded = true;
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
  if (granted) loadTrackers();
  window.bnConsent = { stored: stored, optIn: optIn };
  window.bnSetConsent = function (on) {
    try { localStorage.setItem('bn_consent', on ? 'granted' : 'denied'); } catch (e) {}
    window.bnConsent.stored = on ? 'granted' : 'denied';
    gtag('consent', 'update', state(on));
    if (window.clarity) window.clarity('consent', on);
    if (on) loadTrackers();
  };
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-R8TK8WED2W" />
        <script dangerouslySetInnerHTML={{ __html: ANALYTICS }} />
      </head>
      <body>
        <Providers>{children}</Providers>
        <ConsentBanner />
      </body>
    </html>
  );
}
