import { AUTH_COOKIE, verifyToken } from '../utils/jwt.js';
import { unauthorized } from '../utils/httpError.js';

export function requireAuth(req, _res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;
    const token = req.cookies?.[AUTH_COOKIE] ?? bearer;
    if (!token) throw unauthorized('Debes iniciar sesión');

    const payload = verifyToken(token);
    req.userId = payload.sub;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(unauthorized('Sesión inválida o expirada'));
    }
    next(err);
  }
}
