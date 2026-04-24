export async function findUserByEmail(db, email) {
  return db('users')
    .whereRaw('LOWER(email) = ?', [String(email).toLowerCase()])
    .first();
}

export async function findUserById(db, id) {
  return db('users')
    .where({ id })
    .select('id', 'name', 'email', 'role', 'created_at', 'updated_at')
    .first();
}

export async function findUserWithPasswordById(db, id) {
  return db('users').where({ id }).first();
}

export async function updateUserProfile(db, id, payload) {
  await db('users').where({ id }).update({
    ...payload,
    updated_at: db.fn.now()
  });

  return findUserById(db, id);
}

export async function updateUserPassword(db, id, passwordHash) {
  await db('users').where({ id }).update({
    password_hash: passwordHash,
    updated_at: db.fn.now()
  });
}
