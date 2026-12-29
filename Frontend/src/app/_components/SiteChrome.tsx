'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Footer from '@/components/Footer';
import { AccountNavProvider, ApplyNavProvider } from '@/lib/applyNav';
import logo from '@/assets/logo.svg';

const textDark = 'hsl(0 0% 10%)';
const borderLight = 'hsl(0 0% 10% / 0.12)';
const accent = '#EA5404';

/**
 * Header and footer for the content pages (the blog), in the landing's look.
 * Its own header rather than the landing Navbar, whose links are anchors into
 * the homepage's sections.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const router = useRouter();
  return (
    <ApplyNavProvider openApply={() => router.push('/apply')}>
      <AccountNavProvider
        value={{
          currentUserId: null,
          openAccount: () => router.push('/account'),
          openLogin: () => router.push('/login'),
          openAffiliate: () => router.push('/affiliate'),
        }}
      >
        <div className="landing-root min-h-screen" style={{ backgroundColor: 'hsl(30 30% 93%)', color: textDark }}>
          <header className="border-b" style={{ borderColor: borderLight }}>
            <div className="flex items-center justify-between px-6 sm:px-10 md:px-12" style={{ height: 68 }}>
              <Link href="/" className="flex items-center" aria-label="Builders Node home">
                <img src={logo} alt="Builders Node" className="h-6 w-auto" />
              </Link>
              <nav className="flex items-center gap-5 sm:gap-8">
                <Link href="/blog" className="text-sm font-medium tracking-wide hover:opacity-70 transition-opacity" style={{ color: textDark }}>
                  Blog
                </Link>
                <Link href="/affiliate" className="hidden sm:inline text-sm font-medium tracking-wide hover:opacity-70 transition-opacity" style={{ color: textDark }}>
                  Affiliates
                </Link>
                <Link
                  href="/apply"
                  className="inline-block rounded-full px-5 py-2 text-sm font-semibold tracking-wide transition-transform hover:scale-105"
                  style={{ backgroundColor: accent, color: '#fff', boxShadow: '0 6px 20px rgba(234, 84, 4, 0.35)' }}
                >
                  Apply
                </Link>
              </nav>
            </div>
          </header>
          {children}
          <Footer showEvents={false} />
        </div>
      </AccountNavProvider>
    </ApplyNavProvider>
  );
}
