import {
  changeAuthenticatedPassword,
  getAuthenticatedUser,
  loginUser,
  updateAuthenticatedUser
} from '../services/authService.js';

export async function login(req, res, next) {
  try {
    const data = await loginUser(req.body);
    res.json({ success: true, message: 'Login successful', data });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const data = await getAuthenticatedUser(req.user.id);
    res.json({ success: true, message: 'Authenticated user retrieved', data });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const data = await updateAuthenticatedUser(req.user.id, req.body);
    res.json({ success: true, message: 'Profile updated', data });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    await changeAuthenticatedPassword(req.user.id, req.body);
    res.json({ success: true, message: 'Password changed' });
  } catch (error) {
    next(error);
  }
}
