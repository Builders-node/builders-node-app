import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { C, T } from './tokens';

/**
 * The shared building blocks of the public site. Every button, label and
 * section heading goes through these, so they look the same on every page.
 */

export type ButtonVariant =
  /** Orange fill: the main action (Apply). One per view where possible. */
  | 'primary'
  /** Brown outline on light or yellow surfaces. */
  | 'secondary'
  /** White outline on photos and dark surfaces. */
  | 'onDark'
  /** White fill on photos and dark surfaces. */
  | 'light';

export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT: Record<ButtonVariant, { className: string; style: CSSProperties }> = {
  primary: { className: 'border border-transparent hover:brightness-110', style: { backgroundColor: C.orange, color: C.white } },
  // Colours as classes, not inline style: an inline colour would beat the
  // hover class and leave brown text on the brown hover fill.
  secondary: { className: 'border border-[#3A2116] bg-transparent text-[#26170F] hover:bg-[#3A2116] hover:text-white', style: {} },
  onDark: { className: 'border bg-white/5 backdrop-blur-sm hover:bg-white/15', style: { borderColor: 'rgba(255,255,255,0.6)', color: C.white } },
  light: { className: 'border border-transparent hover:opacity-90', style: { backgroundColor: C.white, color: C.text } },
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-[13px]',
  md: 'px-6 py-3 text-sm',
  lg: 'px-7 py-3.5 text-sm',
};

export function buttonClass({ size = 'md', variant = 'primary', block = false }: { size?: ButtonSize; variant?: ButtonVariant; block?: boolean } = {}) {
  return `${block ? 'flex w-full' : 'inline-flex'} items-center justify-center gap-2 rounded-md font-normal no-underline cursor-pointer transition-all duration-300 hover:scale-[1.03] ${SIZE[size]} ${VARIANT[variant].className}`;
}

export function buttonStyle(variant: ButtonVariant = 'primary'): CSSProperties {
  return VARIANT[variant].style;
}

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
  /** Renders an <a> when set, otherwise a <button>. */
  href?: string;
  target?: string;
  rel?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  type?: 'button' | 'submit';
  disabled?: boolean;
};

export function Button({ children, variant = 'primary', size = 'md', block, className = '', href, target, rel, onClick, type = 'button', disabled }: ButtonProps) {
  const cls = `${buttonClass({ size, variant, block })} ${disabled ? 'opacity-60 pointer-events-none' : ''} ${className}`;
  const style = buttonStyle(variant);
  if (href) {
    return (
      <a href={href} target={target} rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)} onClick={onClick} className={cls} style={style}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls} style={style}>
      {children}
    </button>
  );
}

/** Small sentence-case label above a heading, or a caption. */
export function Eyebrow({ children, color = C.muted, className = '', as: Tag = 'p' }: { children: ReactNode; color?: string; className?: string; as?: 'p' | 'span' | 'h4' }) {
  return <Tag className={`m-0 ${T.label} ${className}`} style={{ color }}>{children}</Tag>;
}

/** A small filled chip ("Get in touch", "Most popular", "Coming soon"). */
export function Chip({ children, tone = 'brown', className = '' }: { children: ReactNode; tone?: 'brown' | 'orange' | 'light'; className?: string }) {
  const style: CSSProperties =
    tone === 'orange' ? { backgroundColor: C.orange, color: C.white } : tone === 'light' ? { backgroundColor: C.white, color: C.text } : { backgroundColor: C.brown, color: C.sun };
  return <span className={`inline-flex items-center rounded-md px-3 py-1.5 text-[12px] ${className}`} style={style}>{children}</span>;
}

/** Eyebrow plus section heading, the standard opening of a section. */
export function SectionHeading({ eyebrow, title, color = C.text, eyebrowColor, className = '', id }: { eyebrow?: ReactNode; title: ReactNode; color?: string; eyebrowColor?: string; className?: string; id?: string }) {
  return (
    <div className={className}>
      {eyebrow ? <Eyebrow color={eyebrowColor}>{eyebrow}</Eyebrow> : null}
      <h2 id={id} className={`${T.h2} ${eyebrow ? 'mt-4' : 'mt-0'} mb-0`} style={{ color }}>{title}</h2>
    </div>
  );
}
