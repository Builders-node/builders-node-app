import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LandingPage, landingMetadata } from '../../_components/LandingPage';
import { getLanding, landingsOf } from '@/seo/landings';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return landingsOf('glossary').map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getLanding('glossary', (await params).slug);
  return page ? landingMetadata(page) : {};
}

export default async function Page({ params }: Props) {
  const page = getLanding('glossary', (await params).slug);
  if (!page) notFound();
  return <LandingPage page={page} />;
}
