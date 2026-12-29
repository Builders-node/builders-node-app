import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LandingPage, landingMetadata } from '../../../_components/LandingPage';
import { getLanding, landingsOf } from '@/seo/landings';

type Props = { params: Promise<{ country: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return landingsOf('country').map((page) => ({ country: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getLanding('country', (await params).country);
  return page ? landingMetadata(page) : {};
}

export default async function Page({ params }: Props) {
  const page = getLanding('country', (await params).country);
  if (!page) notFound();
  return <LandingPage page={page} />;
}
