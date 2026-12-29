'use client';

import { useEffect, useState } from 'react';

type ConsentWindow = Window & {
  bnConsent?: { stored: string | null; optIn: boolean };
  bnSetConsent?: (granted: boolean) => void;
};

/** Fired by the footer's "Cookie settings" link to show the banner again. */
export const OPEN_CONSENT_EVENT = 'bn:consent-open';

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
    if (!w.bnConsent?.stored) setOpen(true);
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
      className="fixed inset-x-3 bottom-3 z-[1000] mx-auto max-w-xl rounded-2xl border p-4 shadow-xl md:inset-x-auto md:right-5 md:bottom-5 md:p-5"
      style={{ backgroundColor: '#fff', borderColor: 'hsl(0 0% 88%)', color: 'hsl(0 0% 10%)' }}
    >
      <p className="text-sm leading-relaxed">
        {optIn
          ? 'We use cookies for analytics and advertising to understand how the site is used. Nothing is tracked unless you accept.'
          : 'We use cookies for analytics and advertising to understand how the site is used. You can turn them off at any time.'}{' '}
        <a href="/privacy.html" className="underline underline-offset-2" style={{ color: "inherit" }}>
          Privacy policy
        </a>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose(true)}
          className="rounded-full px-6 py-3 text-xs tracking-[0.25em] uppercase font-semibold transition-all duration-300 hover:scale-105"
          style={{ backgroundColor: 'hsl(0 0% 10%)', color: '#fff' }}
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => choose(false)}
          className="rounded-full border px-6 py-3 text-xs tracking-[0.25em] uppercase font-semibold transition-all duration-300 hover:scale-105"
          style={{ borderColor: 'hsl(0 0% 10% / 0.12)', color: 'hsl(0 0% 10%)' }}
        >
          Decline
        </button>
      </div>
    </div>
  );
}
