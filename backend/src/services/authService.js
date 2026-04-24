import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';
import { env } from '../config/env.js';
import {
  findUserByEmail,
  findUserById,
  findUserWithPasswordById,
  updateUserPassword,
  updateUserProfile
} from '../repositories/userRepository.js';
import { httpError } from '../utils/httpError.js';
import {
  normalizeLoginPayload,
  normalizePasswordPayload,
  normalizeProfilePayload
} from '../validators/authValidator.js';

export async function loginUser(payload) {
  const validation = normalizeLoginPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Login payload is invalid', validation.errors);
  }

  const user = await findUserByEmail(db, validation.value.email);
  if (!user) {
    throw httpError(401, 'Invalid email or password.');
  }

  const passwordMatches = await bcrypt.compare(validation.value.password, user.password_hash);
  if (!passwordMatches) {
    throw httpError(401, 'Invalid email or password.');
  }

  const safeUser = toSafeUser(user);
  const token = jwt.sign(
    {
      sub: safeUser.id,
      role: safeUser.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return { token, user: safeUser };
}

export async function getAuthenticatedUser(id) {
  const user = await findUserById(db, id);
  if (!user) throw httpError(401, 'Authentication required.');
  return user;
}

export async function updateAuthenticatedUser(id, payload) {
  const existing = await findUserById(db, id);
  if (!existing) throw httpError(401, 'Authentication required.');

  const validation = normalizeProfilePayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Profile payload is invalid', validation.errors);
  }

  const duplicate = await findUserByEmail(db, validation.value.email);
  if (duplicate && Number(duplicate.id) !== Number(id)) {
    throw httpError(409, 'Email is already used by another user.', [
      { path: 'email', message: 'Use a different email address.' }
    ]);
  }

  return updateUserProfile(db, id, validation.value);
}

export async function changeAuthenticatedPassword(id, payload) {
  const user = await findUserWithPasswordById(db, id);
  if (!user) throw httpError(401, 'Authentication required.');

  const validation = normalizePasswordPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Password payload is invalid', validation.errors);
  }

  const currentPasswordMatches = await bcrypt.compare(validation.value.currentPassword, user.password_hash);
  if (!currentPasswordMatches) {
    throw httpError(422, 'Current password is incorrect.', [
      { path: 'current_password', message: 'Enter your current password correctly.' }
    ]);
  }

  const passwordHash = await bcrypt.hash(validation.value.newPassword, 12);
  await updateUserPassword(db, id, passwordHash);
}

function toSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}
