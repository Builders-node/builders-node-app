'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Landing } from '@/views/Landing';
import { Apply } from '@/views/Apply';
import { Affiliate } from '@/views/Affiliate';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { pathForPage, type PageId } from '@/data/dashboard';
import { readSession, storeUserId, storeUserRole } from '@/lib/session';
import type { PublicRoute } from '@/seo/site';

const ADMIN_ROLES = ['SUPER_ADMIN', 'MODERATOR', 'COMMUNITY_LEADER'];

/**
 * A server-rendered marketing page (/, /apply, /affiliate).
 *
 * The server renders it for a guest — no session exists there — so search
 * engines and link previews get the full page. After hydration it reads the
 * stored session and behaves as it did inside App: the same component, the
 * same props, and `setActivePage` becomes a route change.
 */
export function MarketingPage({ route }: { route: PublicRoute }) {
  const router = useRouter();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

  useEffect(() => {
    const session = readSession();
    // A signed-in member never sits on the public landing (as in App.tsx):
    // staff go to the admin panel, everyone else to their account.
    if (route === 'landing' && session.userId) {
      router.replace(pathForPage(ADMIN_ROLES.includes(session.role ?? '') ? 'adminDashboard' : 'profile'));
      return;
    }
    setCurrentUserId(session.userId);
    setCurrentUserRole(session.role);
  }, [route, router]);

  const setActivePage = useCallback((page: PageId) => router.push(pathForPage(page)), [router]);
  const updateUserId = useCallback((userId: string | null) => {
    storeUserId(userId);
    setCurrentUserId(userId);
    if (!userId) setCurrentUserRole(null);
  }, []);
  const updateUserRole = useCallback((role: string | null) => {
    storeUserRole(role);
    setCurrentUserRole(role);
  }, []);

  return (
    <ErrorBoundary>
      {route === 'landing' ? (
        <Landing setActivePage={setActivePage} currentUserId={currentUserId} />
      ) : route === 'apply' ? (
        <Apply
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          setActivePage={setActivePage}
          setCurrentUserId={updateUserId}
          setCurrentUserRole={updateUserRole}
        />
      ) : (
        <Affiliate setActivePage={setActivePage} currentUserId={currentUserId} />
      )}
    </ErrorBoundary>
  );
}
