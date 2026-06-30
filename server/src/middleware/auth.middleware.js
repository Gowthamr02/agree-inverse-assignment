import jwt from 'jsonwebtoken';

/**
 * Express middleware that protects routes.
 * Expects an `Authorization: Bearer <token>` header, verifies the JWT, and
 * attaches the decoded payload to req.user. Responds 401 on any failure.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Missing or malformed Authorization header' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { sub, email }
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}
