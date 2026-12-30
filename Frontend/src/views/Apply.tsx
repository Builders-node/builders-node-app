import { useEffect, useState } from 'react';
import ApplyForm from '@/components/ApplyForm';
import { Toaster } from '@/components/ui/toaster';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AccountNavProvider, ApplyNavProvider } from '@/lib/applyNav';
import featApartment from '@/assets/pricing/apartment.webp';
import featPool from '@/assets/life/pool.webp';
import featGym from '@/assets/gallery-3.jpg';
import featWorkshops from '@/assets/gallery-9.webp';
import featFounders from '@/assets/gallery-5.webp';
import featCommunity from '@/assets/life/community-dinner.webp';
import featCoworking from '@/assets/adv-coworking.jpg';
import { apiRequest } from '../lib/api';
import { goToApplyThanks } from '../lib/applyThanks';
import { useStartingPrice } from '../lib/membership-plans';
import type { PageId } from '../data/dashboard';
import { C } from '@/design/tokens';

type ApplyProps = {
  currentUserId: string | null;
  /** Kept for prop compatibility; routing no longer branches on role here. */
  currentUserRole?: string | null;
  setActivePage: (page: PageId) => void;
  setCurrentUserId?: (userId: string | null) => void;
  setCurrentUserRole?: (role: string | null) => void;
};

/**
 * What the Coliving plan includes, as the landing's pricing card lists it.
 * Meals are an optional add-on now, so they are not shown as included.
 */
const features = [
  { img: featApartment, label: 'Private apartment' },
  { img: featCoworking, label: 'Coworking' },
  { img: featPool, label: 'Pool' },
  { img: featGym, label: 'Gym' },
  { img: featWorkshops, label: 'Workshops' },
  { img: featFounders, label: 'Founder sessions' },
  { img: featCommunity, label: 'Community' },
];

export function Apply({ currentUserId, setActivePage, setCurrentUserId, setCurrentUserRole }: ApplyProps) {
  const [prefill, setPrefill] = useState<{ email?: string; fullName?: string }>({});
  // From the plan catalogue, like the landing — this was the last place the
  // price was typed out by hand.
  const { price: startingPrice } = useStartingPrice();

  // Called when the applicant sets a password and their account is created —
  // sign them in so the success screen (and the app) treat them as logged in.
  const onAuthenticated = (session: { accessToken: string; user: { id: string; role: string } }) => {
    localStorage.setItem('terminus_access_token', session.accessToken);
    setCurrentUserId?.(session.user.id);
    setCurrentUserRole?.(session.user.role);
  };
  const scrollToForm = () => document.getElementById('apply-form')?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    if (!currentUserId) return;
    apiRequest<{ account: { email: string; fullName?: string | null } }>(`/users/${currentUserId}/home`)
      .then((home) => setPrefill({ email: home.account.email, fullName: home.account.fullName ?? '' }))
      .catch(() => {
        /* no prefill on failure */
      });
  }, [currentUserId]);

  return (
    <>
      <ApplyNavProvider openApply={scrollToForm}>
      <AccountNavProvider
        value={{
          currentUserId,
          openAccount: () => setActivePage('profile'),
          openLogin: () => setActivePage('login'),
          openAffiliate: () => setActivePage('affiliate'),
        }}
      >
      <div className="landing-root" style={{ minHeight: '100vh', backgroundColor: C.bg, color: C.text }}>
        {/* The site navbar, as on every other page. */}
        <Navbar standalone />
        <div style={{ height: 76 }} aria-hidden="true" />

        <main className="px-8 md:px-12 pb-28 pt-10 sm:pt-14">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-normal tracking-[-0.025em] leading-[1.05]">Apply to Builders Node</h1>
            <p className="mt-4 max-w-2xl text-base md:text-lg leading-relaxed" style={{ color: C.muted }}>
              A coliving community where founders, builders and creators live in the same tower, work on their own
              projects, and share dinners, sport and weekends. Coliving — {startingPrice}/month: private
              apartment, community, coworking, pool, gym and sauna.
            </p>

            {/* Feature gallery — auto-scrolling marquee */}
            <div className="apply-marquee mt-8 -mx-8 md:-mx-12">
              <div className="apply-marquee-track">
                {[...features, ...features].map((feature, index) => (
                  <div key={`${feature.label}-${index}`} className="relative flex-shrink-0 w-60 sm:w-64 h-56 sm:h-64 rounded-[12px] overflow-hidden">
                    <img src={feature.img} alt={feature.label} className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0.05) 45%)' }} />
                    <span className="absolute top-5 left-0 right-0 text-center text-white text-lg sm:text-xl font-medium px-3">{feature.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Form. A finished application leaves by a full page load to
                /apply-thanks — see lib/applyThanks.ts for why. */}
            <div id="apply-form" className="mt-12 max-w-3xl mx-auto scroll-mt-24">
              <ApplyForm initialEmail={prefill.email} initialFullName={prefill.fullName} onSuccess={goToApplyThanks} onAuthenticated={onAuthenticated} />
            </div>
          </div>
        </main>
        <Footer showEvents={false} />
      </div>
      </AccountNavProvider>
      </ApplyNavProvider>
      <Toaster />
    </>
  );
}
