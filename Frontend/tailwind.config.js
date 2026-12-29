import tailwindcssAnimate from 'tailwindcss-animate';
import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  // Only generate utilities for the landing sources to keep the dashboard untouched.
  content: [
    './src/components/**/*.{ts,tsx}',
    './src/views/Landing.tsx',
    './src/views/Apply.tsx',
    './src/views/ApplyThanks.tsx',
    './src/views/Affiliate.tsx',
    './src/views/Guide.tsx',
    './src/views/NotFound.tsx',
    './src/views/legal/**/*.{ts,tsx}',
    // The ca.buildersnode.com site. A whole subtree rather than named files:
    // it is a marketing site that will grow pages, and a missing entry here
    // renders with half its utilities and no error anywhere.
    './src/sites/**/*.{ts,tsx}',
    // The Next.js routes (blog and the marketing wrappers).
    './src/app/**/*.{ts,tsx}',
  ],
  prefix: '',
  // Preflight is OFF so Tailwind's global reset does not affect the existing
  // dashboard styles. The landing gets a scoped reset in tailwind.css.
  corePlugins: { preflight: false },
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        // Colliding names (accent/border/muted) are namespaced to --bn-* so they
        // don't clobber the dashboard's own CSS variables of the same name.
        border: 'hsl(var(--bn-border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
        muted: { DEFAULT: 'hsl(var(--bn-muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--bn-accent))', foreground: 'hsl(var(--accent-foreground))' },
        popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [tailwindcssAnimate, typography],
};
