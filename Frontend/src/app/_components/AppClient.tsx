'use client';

import dynamic from 'next/dynamic';

/**
 * The member app and admin panel — App.tsx and everything under it, unchanged.
 *
 * Client-only: it decides what to render from the stored session and the
 * address bar, neither of which exists on the server, and none of it is for
 * search engines. App keeps its own routing for these paths (history API), as
 * it did under Vite.
 */
const App = dynamic(() => import('@/App'), {
  ssr: false,
  loading: () => <div style={{ minHeight: '100vh' }} aria-busy="true" />,
});

export function AppClient() {
  return <App />;
}
