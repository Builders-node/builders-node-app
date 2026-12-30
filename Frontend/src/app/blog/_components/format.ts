import { C } from '@/design/tokens';
export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Read from the shared design tokens (src/design/tokens.ts). */
export const colors = {
  text: C.text,
  muted: C.muted,
  border: C.line,
  card: C.band,
  accent: C.orange,
  accentDark: C.text,
};
