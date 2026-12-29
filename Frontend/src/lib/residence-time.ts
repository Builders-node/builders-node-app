/**
 * The residence's clock. Próspera (Roatán, Honduras) is UTC-6 all year, with
 * no daylight saving. Dates that describe life at the house — when a lead came
 * in, when an invoice is due — are days there, not in UTC (where anything after
 * 6 PM local already falls on tomorrow) and not on whatever clock the viewer's
 * laptop happens to be set to.
 */
export const RESIDENCE_TIME_ZONE = 'America/Tegucigalpa';

/** "YYYY-MM-DD" for the instant, as a calendar day at the residence. */
export function residenceDay(value: string | Date | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  // en-CA formats as YYYY-MM-DD.
  return date.toLocaleDateString('en-CA', { timeZone: RESIDENCE_TIME_ZONE });
}

/** Today at the residence, "YYYY-MM-DD" — the default for date inputs. */
export function residenceToday(): string {
  return residenceDay(new Date());
}

/**
 * A spreadsheet cell, quoted and made inert. A value that starts with = + - @
 * (or a tab/CR) is run as a formula by Excel and Google Sheets, and names and
 * emails here come from public forms, so they are prefixed with an apostrophe.
 */
export function csvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
