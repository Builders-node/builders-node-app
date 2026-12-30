/**
 * Builders Node design tokens: the only place colours, spacing and type
 * sizes for the public site are defined. Components read from here instead
 * of hard-coding values, so a change lands everywhere at once.
 * See Frontend/DESIGN.md.
 */
export const C = {
  /** Page background (cream). */
  bg: '#FAF8F1',
  /** Alternate band background. */
  band: '#EFECE2',
  /** Body and heading text (brown-black). */
  text: '#26170F',
  /** Secondary text. */
  muted: '#6F655D',
  /** Hairlines and dividers on light surfaces. */
  line: 'rgba(38, 23, 15, 0.12)',
  /** Dark surfaces: footer, dark panels. */
  brown: '#3A2116',
  /** Accent and primary buttons. */
  orange: '#EA5404',
  /** Hero card and closing panel only. */
  sun: '#E9D83E',
  blue: '#CDD6F6',
  sage: '#DCDACB',
  white: '#FFFFFF',
  /** Text and lines on dark surfaces. */
  onDark: 'rgba(255, 255, 255, 0.92)',
  onDarkMuted: 'rgba(255, 255, 255, 0.6)',
  onDarkLine: 'rgba(255, 255, 255, 0.2)',
} as const;

/** Horizontal page padding used by every section. */
export const PAD = 'px-6 md:px-12 lg:px-16';
/** Vertical rhythm for a normal section. */
export const SECTION_Y = 'py-20 md:py-28';

/** Type scale. */
export const T = {
  /** Small labels, eyebrows, tags, captions. */
  label: 'text-[12px] md:text-[13px] tracking-normal',
  /** Body copy. */
  body: 'text-[15px] md:text-base leading-relaxed',
  /** Section heading. */
  h2: 'text-3xl md:text-[2.6rem] font-normal tracking-[-0.025em] leading-[1.1]',
  /** Big display heading (heroes, closing panel). */
  display: 'text-5xl md:text-7xl font-normal tracking-[-0.035em] leading-[1.02]',
} as const;

/** Corner radii: controls, cards, hero panels. */
export const RADIUS = { control: 'rounded-md', card: 'rounded-[12px]', panel: 'rounded-[16px]' } as const;
