'use client';

import dynamic from 'next/dynamic';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const CaSite = dynamic(() => import('@/sites/ca/CaSite').then((m) => m.CaSite), {
  ssr: false,
  loading: () => <div style={{ minHeight: '100vh', backgroundColor: 'hsl(30 30% 93%)' }} aria-busy="true" />,
});

/** ca.buildersnode.com, client-rendered as before (it is noindex). */
export function CaClient() {
  return (
    <ErrorBoundary>
      <CaSite />
    </ErrorBoundary>
  );
}
