import type { Metadata } from 'next';
import { CaClient } from '../../_components/CaClient';

/**
 * ca.buildersnode.com — reached only through the rewrite in src/proxy.ts,
 * which maps that host onto /ca. A campaign site: never indexed.
 */
export const metadata: Metadata = {
  title: 'Builders Node',
  robots: { index: false, follow: false },
};

export default function CaRoute() {
  return <CaClient />;
}
