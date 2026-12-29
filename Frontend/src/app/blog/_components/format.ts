export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const colors = {
  text: 'hsl(0 0% 10%)',
  muted: 'hsl(0 0% 42%)',
  border: 'hsl(0 0% 10% / 0.12)',
  card: 'hsl(30 30% 96%)',
  accent: '#EA5404',
  accentDark: '#B13B0A',
};
