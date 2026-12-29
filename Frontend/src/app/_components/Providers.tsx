'use client';

import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { captureReferralFromUrl } from '@/lib/referral';
import { captureCampaignFromUrl } from '@/lib/campaign';

// Before anything renders: App's URL-sync effect rewrites the address to a bare
// path on its first navigation, and ?ref / ?src would be gone with it. Module
// scope, so it runs once, when the client bundle loads — on every entry page,
// the marketing routes included.
if (typeof window !== 'undefined') {
  captureReferralFromUrl();
  captureCampaignFromUrl();
}

/**
 * App-wide client providers. The query cache lives here, at the root, so it
 * outlives navigation between routes. On the server each request gets a fresh
 * client — a module singleton there would be shared between visitors.
 */
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => (typeof window === 'undefined' ? new QueryClient() : queryClient));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
