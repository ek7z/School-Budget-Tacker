import bcrypt from 'bcrypt';

export async function seed(knex) {
  const email = 'admin@schoolcanteen.test';
  const existing = await knex('users').where({ email }).first();

  if (existing) return;

  const passwordHash = await bcrypt.hash('Admin123!', 12);

  await knex('users').insert({
    name: 'Juan Dela Cruz',
    email,
    password_hash: passwordHash,
    role: 'admin'
  });
}
