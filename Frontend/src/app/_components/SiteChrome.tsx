'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AccountNavProvider, ApplyNavProvider } from '@/lib/applyNav';
import { readSession } from '@/lib/session';
import { C } from '@/design/tokens';

/**
 * The site's own navigation and footer around the content pages (the blog):
 * the same Navbar as the homepage, in its solid form, with the section links
 * pointing back at the homepage.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  useEffect(() => setCurrentUserId(readSession().userId), []);

  return (
    <ApplyNavProvider openApply={() => router.push('/apply')}>
      <AccountNavProvider
        value={{
          currentUserId,
          openAccount: () => router.push('/account'),
          openLogin: () => router.push('/login'),
          openAffiliate: () => router.push('/affiliate'),
        }}
      >
        <div className="landing-root min-h-screen" style={{ backgroundColor: C.bg, color: C.text }}>
          <Navbar standalone />
          {/* Room for the fixed navbar. */}
          <div style={{ paddingTop: 76 }}>{children}</div>
          <Footer showEvents={false} />
        </div>
      </AccountNavProvider>
    </ApplyNavProvider>
  );
}
