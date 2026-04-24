export async function seed(knex) {
  const hasSettingsTable = await knex.schema.hasTable('app_settings');
  if (!hasSettingsTable) {
    console.warn('Skipping app settings seed because app_settings table does not exist. Run migrations first.');
    return;
  }

  const existing = await knex('app_settings').first();
  const payload = {
    school_name: 'Canumay West Elementary School',
    school_address: null,
    division_name: 'Schools Division Office',
    default_school_year: '2025 - 2026',
    default_avg_gain_per_capita: 15,
    default_months_count: 10,
    prepared_by_name: 'MOISES M. MELENDEZ, III',
    recommending_approval_name: 'EDNA S. MADRID',
    approved_by_name: 'NOEL D. BAGANO'
  };

  if (existing) {
    await knex('app_settings').where({ id: existing.id }).update(payload);
    return;
  }

  await knex('app_settings').insert(payload);
}
