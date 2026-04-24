import { db } from '../config/db.js';
import { getSettings, upsertSettings } from '../repositories/settingsRepository.js';
import { httpError } from '../utils/httpError.js';
import { normalizeSettingsPayload } from '../validators/settingsValidator.js';

const defaultSettings = {
  id: null,
  school_name: 'Canumay West Elementary School',
  school_address: null,
  division_name: null,
  default_school_year: '2025 - 2026',
  default_avg_gain_per_capita: '15.00',
  default_months_count: 10,
  prepared_by_name: 'MOISES M. MELENDEZ, III',
  recommending_approval_name: 'EDNA S. MADRID',
  approved_by_name: 'NOEL D. BAGANO'
};

export async function getApplicationSettings() {
  return (await getSettings(db)) || defaultSettings;
}

export async function updateApplicationSettings(payload) {
  const validation = normalizeSettingsPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Settings payload is invalid', validation.errors);
  }

  return upsertSettings(db, validation.value);
}
