import { fromCents, toCents } from '../utils/budgetMath.js';

function field(path, message) {
  return { path, message };
}

export function normalizeSettingsPayload(payload = {}) {
  const errors = [];
  const schoolName = String(payload.school_name || '').trim();
  const avgGainCents = toCents(payload.default_avg_gain_per_capita ?? 15);
  const monthsCount = Number(payload.default_months_count ?? 10);

  if (!schoolName) errors.push(field('school_name', 'School name is required.'));
  if (avgGainCents === null || avgGainCents < 0) {
    errors.push(field('default_avg_gain_per_capita', 'Default average gain must be a valid non-negative amount.'));
  }
  if (!Number.isInteger(monthsCount) || monthsCount <= 0) {
    errors.push(field('default_months_count', 'Default months count must be a positive whole number.'));
  }

  return {
    errors,
    value: {
      school_name: schoolName,
      school_address: payload.school_address ? String(payload.school_address).trim() : null,
      division_name: payload.division_name ? String(payload.division_name).trim() : null,
      default_school_year: payload.default_school_year ? String(payload.default_school_year).trim() : null,
      default_avg_gain_per_capita: fromCents(avgGainCents ?? 0),
      default_months_count: monthsCount,
      prepared_by_name: payload.prepared_by_name ? String(payload.prepared_by_name).trim() : null,
      recommending_approval_name: payload.recommending_approval_name ? String(payload.recommending_approval_name).trim() : null,
      approved_by_name: payload.approved_by_name ? String(payload.approved_by_name).trim() : null
    }
  };
}
