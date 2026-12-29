import type { Metadata } from 'next';
import { AppClient } from '../_components/AppClient';

/**
 * Every path that isn't a marketing page or the blog: the member area, the
 * admin panel, auth screens, the apply thank-you page, unknown URLs (App shows
 * its own 404). Kept out of the index; App sets each view's title itself.
 */
export const metadata: Metadata = {
  title: 'Builders Node',
  robots: { index: false, follow: true },
};

export default function AppRoute() {
  return <AppClient />;
}
