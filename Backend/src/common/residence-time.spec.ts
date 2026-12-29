import { residencePeriodStart } from './residence-time';

describe('residencePeriodStart', () => {
  // Thu 31 Dec 2026, 7 PM in Roatán = Fri 1 Jan 2027, 01:00 UTC.
  const eveningOfNewYearsEve = new Date('2027-01-01T01:00:00Z');

  it('keeps an evening on the residence day, not the UTC one', () => {
    expect(residencePeriodStart(eveningOfNewYearsEve, 'month').toISOString()).toBe('2026-12-01T06:00:00.000Z');
    expect(residencePeriodStart(eveningOfNewYearsEve, 'year').toISOString()).toBe('2026-01-01T06:00:00.000Z');
  });

  it('starts the week on the residence Sunday at midnight', () => {
    // Sunday 27 Dec 2026, 00:00 in Roatán.
    expect(residencePeriodStart(eveningOfNewYearsEve, 'week').toISOString()).toBe('2026-12-27T06:00:00.000Z');
  });

  it('rolls over at local midnight', () => {
    const justAfterMidnight = new Date('2027-01-01T06:30:00Z'); // 00:30 on 1 Jan in Roatán
    expect(residencePeriodStart(justAfterMidnight, 'month').toISOString()).toBe('2027-01-01T06:00:00.000Z');
  });
});
