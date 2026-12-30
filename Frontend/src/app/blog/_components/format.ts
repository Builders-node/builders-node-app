export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const colors = {
  text: 'hsl(22 43% 10%)',
  muted: 'hsl(27 9% 40%)',
  border: 'hsl(22 43% 10% / 0.12)',
  card: 'hsl(46 27% 91%)',
  accent: '#3A2116',
  accentDark: '#26170F',
};
