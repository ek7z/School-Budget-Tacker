export async function getSettings(db) {
  return db('app_settings').orderBy('id', 'asc').first();
}

export async function upsertSettings(db, payload) {
  const existing = await getSettings(db);

  if (existing) {
    await db('app_settings').where({ id: existing.id }).update({
      ...payload,
      updated_at: db.fn.now()
    });

    return getSettings(db);
  }

  const [id] = await db('app_settings').insert(payload);
  return db('app_settings').where({ id }).first();
}
