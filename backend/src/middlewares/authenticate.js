import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

export function authenticate(req, res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(httpError(401, 'Authentication required.'));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: Number(decoded.sub),
      role: decoded.role
    };
    return next();
  } catch {
    return next(httpError(401, 'Session expired. Please log in again.'));
  }
}
