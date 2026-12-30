'use client';

import { useState } from 'react';
import { Check, Link2, Linkedin, Facebook } from 'lucide-react';
import { colors } from './format';

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/** Share on X, LinkedIn, Facebook, or copy the link. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: 'Share on X', href: `https://x.com/intent/post?url=${u}&text=${t}`, icon: <XIcon /> },
    { label: 'Share on LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <Linkedin size={15} aria-hidden="true" /> },
    { label: 'Share on Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <Facebook size={15} aria-hidden="true" /> },
  ];
  const buttonStyle = { border: `1px solid ${colors.border}`, color: colors.text, backgroundColor: 'transparent' };

  return (
    <div>
      <p className="text-[11px] font-mono tracking-[0.14em] uppercase font-normal mb-3" style={{ color: colors.muted }}>
        Share
      </p>
      <div className="flex gap-2">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            title={link.label}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5"
            style={buttonStyle}
          >
            {link.icon}
          </a>
        ))}
        <button
          type="button"
          aria-label="Copy link"
          title="Copy link"
          onClick={() => {
            navigator.clipboard?.writeText(url).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            });
          }}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5"
          style={{ ...buttonStyle, cursor: 'pointer' }}
        >
          {copied ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
