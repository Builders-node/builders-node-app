/**
 * The residence's clock. Próspera (Roatán, Honduras) is UTC-6 all year with no
 * daylight saving, so a fixed offset is exact.
 *
 * The API runs on Vercel, whose clock is UTC. Anything that turns an instant
 * into a day or a time for people at the house — an event's date in a
 * notification, where "this week" or "this month" starts — has to say so
 * explicitly, or an evening in Roatán (after 6 PM) lands on tomorrow.
 */
export const RESIDENCE_TIME_ZONE = 'America/Tegucigalpa';
export const RESIDENCE_UTC_OFFSET_HOURS = -6;

const OFFSET_MS = RESIDENCE_UTC_OFFSET_HOURS * 3600 * 1000;

/**
 * Midnight at the residence at the start of the given period containing `now`,
 * as a UTC instant. Weeks start on Sunday, matching the admin's week view.
 */
export function residencePeriodStart(now: Date, period: 'week' | 'month' | 'year'): Date {
  // Shift so the UTC fields read as residence wall-clock, truncate, shift back.
  const local = new Date(now.getTime() + OFFSET_MS);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  const d = local.getUTCDate();
  let startLocal: number;
  if (period === 'year') startLocal = Date.UTC(y, 0, 1);
  else if (period === 'month') startLocal = Date.UTC(y, m, 1);
  else startLocal = Date.UTC(y, m, d - local.getUTCDay());
  return new Date(startLocal - OFFSET_MS);
}
