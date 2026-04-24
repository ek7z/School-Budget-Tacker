function field(path, message) {
  return { path, message };
}

export function normalizeLoginPayload(payload = {}) {
  const errors = [];
  const email = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');

  if (!email) {
    errors.push(field('email', 'Email is required.'));
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push(field('email', 'Email format is invalid.'));
  }

  if (!password) {
    errors.push(field('password', 'Password is required.'));
  }

  return {
    errors,
    value: { email, password }
  };
}

export function normalizeProfilePayload(payload = {}) {
  const errors = [];
  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();

  if (!name) {
    errors.push(field('name', 'Name is required.'));
  }

  if (!email) {
    errors.push(field('email', 'Email is required.'));
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push(field('email', 'Email format is invalid.'));
  }

  return {
    errors,
    value: { name, email }
  };
}

export function normalizePasswordPayload(payload = {}) {
  const errors = [];
  const currentPassword = String(payload.current_password || '');
  const newPassword = String(payload.new_password || '');
  const confirmPassword = String(payload.confirm_password || '');

  if (!currentPassword) errors.push(field('current_password', 'Current password is required.'));
  if (newPassword.length < 8) errors.push(field('new_password', 'New password must be at least 8 characters.'));
  if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    errors.push(field('new_password', 'New password must include uppercase, lowercase, and number characters.'));
  }
  if (newPassword !== confirmPassword) errors.push(field('confirm_password', 'Password confirmation does not match.'));

  return {
    errors,
    value: { currentPassword, newPassword }
  };
}
