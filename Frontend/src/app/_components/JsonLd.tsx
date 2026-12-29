import { jsonLdString } from '@/seo/site';

/** Structured data for a page, rendered on the server into the HTML. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}
