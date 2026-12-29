import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppClient } from '../_components/AppClient';
import { pageForPath } from '@/data/dashboard';

/**
 * The member area, the admin panel, auth screens and the apply thank-you
 * page: every path the client-side App knows. Kept out of the index; App sets
 * each view's title itself. Any other path is a real 404 (not a 200 with an
 * error message, which Google reports as a "soft 404").
 */
export const metadata: Metadata = {
  title: 'Builders Node',
  robots: { index: false, follow: true },
};

type Props = { params: Promise<{ slug: string[] }> };

export default async function AppRoute({ params }: Props) {
  const { slug } = await params;
  const path = '/' + slug.map((part) => decodeURIComponent(part)).join('/');
  if (!pageForPath(path)) notFound();
  return <AppClient />;
}
