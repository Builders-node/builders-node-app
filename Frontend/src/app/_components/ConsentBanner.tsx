'use client';

import { useEffect, useState } from 'react';

type ConsentWindow = Window & {
  bnConsent?: { stored: string | null; optIn: boolean };
  bnSetConsent?: (granted: boolean) => void;
};

/** Fired by the footer's "Cookie settings" link to show the banner again. */
export const OPEN_CONSENT_EVENT = 'bn:consent-open';

/**
 * The member app, the admin panel and the sign-in screens. The banner is about
 * the marketing site's analytics, which never load there, and on these screens
 * it sat over the content and the action buttons.
 */
const APP_PATH = /^\/(admin|account|users|security|profile|community|resources|pass|login|signup|setup-password|reset-password|forgot-password|verify-email|admin-login|apply-thanks)(\/|$)/;

/**
 * The cookie banner. Shown until the visitor chooses, and again from the
 * footer's "Cookie settings". The choice itself is applied by the inline
 * analytics script in the root layout (window.bnSetConsent).
 *
 * Where tracking needs a yes first (bn_region=optin), the text says nothing
 * runs until they accept; elsewhere, that analytics are on and they can turn
 * them off.
 */
export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [optIn, setOptIn] = useState(true);

  useEffect(() => {
    const w = window as ConsentWindow;
    setOptIn(w.bnConsent?.optIn ?? true);
    if (!w.bnConsent?.stored && !APP_PATH.test(window.location.pathname)) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (granted: boolean) => {
    (window as ConsentWindow).bnSetConsent?.(granted);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-3 z-[1000] mx-auto max-w-md rounded-2xl p-6 md:inset-x-auto md:right-6 md:bottom-6 md:p-7"
      style={{
        backgroundColor: 'hsl(30 30% 96%)',
        border: '1px solid hsl(0 0% 10% / 0.12)',
        color: 'hsl(0 0% 10%)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.18)',
      }}
    >
      <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: '#EA5404' }}>
        Cookies
      </p>
      <p className="mt-3 mb-0 text-sm font-light leading-relaxed" style={{ color: 'hsl(0 0% 36%)' }}>
        {optIn
          ? 'We use cookies for analytics and advertising to understand how the site is used. Nothing is tracked unless you accept.'
          : 'We use cookies for analytics and advertising to understand how the site is used. You can turn them off at any time.'}{' '}
        <a href="/privacy.html" className="underline underline-offset-4 font-medium" style={{ color: '#B13B0A' }}>
          Privacy policy
        </a>
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => choose(true)}
          className="cursor-pointer rounded-full px-7 py-3 text-xs tracking-[0.25em] uppercase font-semibold text-white transition-all duration-300 hover:scale-105"
          style={{ backgroundColor: '#EA5404', border: 'none', boxShadow: '0 10px 28px rgba(234, 84, 4, 0.35)' }}
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => choose(false)}
          className="cursor-pointer rounded-full px-7 py-3 text-xs tracking-[0.25em] uppercase font-semibold transition-all duration-300 hover:scale-105 bg-transparent hover:bg-white"
          style={{ border: '1px solid hsl(0 0% 10% / 0.12)', color: 'hsl(0 0% 10%)' }}
        >
          Decline
        </button>
      </div>
    </div>
  );
}
