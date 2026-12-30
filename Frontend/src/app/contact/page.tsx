import { CompanyPage, companyMetadata } from '../_components/CompanyPage';
import { colors } from '../blog/_components/format';
import { CONTACT_EMAIL } from '@/seo/site';

export const metadata = companyMetadata('contact');

const CHANNELS = [
  { label: 'Email', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { label: 'WhatsApp', value: 'Chat with the team', href: 'https://wa.me/380934921005' },
  { label: 'Discord', value: 'Join the community', href: 'https://discord.gg/Aa4jqe4dth' },
  { label: 'Telegram', value: '@buildersnodecom', href: 'https://t.me/buildersnodecom' },
  { label: 'Instagram', value: '@buildersnode', href: 'https://instagram.com/buildersnode' },
];

export default function Page() {
  return (
    <CompanyPage
      pageKey="contact"
      links={[
        { label: 'Apply', href: '/apply' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Pricing', href: '/pricing' },
        { label: 'Affiliate program', href: '/affiliate' },
      ]}
    >
      <section className="px-8 md:px-12 py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 list-none p-0">
          {CHANNELS.map((channel) => (
            <li key={channel.label}>
              <a
                href={channel.href}
                {...(channel.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="block rounded-[12px] border p-6 transition-colors hover:bg-white"
                style={{ borderColor: colors.border, color: colors.text }}
              >
                <p className="text-xs font-mono tracking-[0.14em] uppercase font-normal" style={{ color: colors.muted }}>{channel.label}</p>
                <p className="mt-3 text-xl font-light">{channel.value}</p>
              </a>
            </li>
          ))}
        </ul>
        <address className="mt-10 not-italic text-sm" style={{ color: colors.muted }}>
          Builders Node · Duna Tower, Próspera · Roatán, Bay Islands, Honduras
        </address>
      </section>
    </CompanyPage>
  );
}
