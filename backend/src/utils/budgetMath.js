export const DEFAULT_MONTHS = [
  { name: 'June', shortName: 'JUN', order: 1 },
  { name: 'July', shortName: 'JUL', order: 2 },
  { name: 'August', shortName: 'AUG', order: 3 },
  { name: 'September', shortName: 'SEP', order: 4 },
  { name: 'October', shortName: 'OCT', order: 5 },
  { name: 'November', shortName: 'NOV', order: 6 },
  { name: 'December', shortName: 'DEC', order: 7 },
  { name: 'January', shortName: 'JAN', order: 8 },
  { name: 'February', shortName: 'FEB', order: 9 },
  { name: 'March', shortName: 'MAR', order: 10 }
];

export function toCents(value) {
  if (value === null || value === undefined || value === '') return null;
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) return null;
  return Math.round(normalized * 100);
}

export function fromCents(cents) {
  return (cents / 100).toFixed(2);
}

export function sumCents(values) {
  return values.reduce((total, value) => total + (toCents(value) ?? 0), 0);
}

export function toBasisPoints(value) {
  if (value === null || value === undefined || value === '') return null;
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) return null;
  return Math.round(normalized * 10000);
}

export function computeTotalBudgetCents(avgGainPerCapita, totalEnrollment, monthsCount) {
  const avgGainCents = toCents(avgGainPerCapita);
  const enrollment = Number(totalEnrollment);
  const months = Number(monthsCount);

  if (avgGainCents === null || !Number.isInteger(enrollment) || !Number.isInteger(months)) {
    return null;
  }

  return avgGainCents * enrollment * months;
}

export function computeAllocatedAmountCents(totalBudgetCents, percentage) {
  const basisPoints = toBasisPoints(percentage);
  if (basisPoints === null) return null;
  return Math.round((totalBudgetCents * basisPoints) / 10000);
}
