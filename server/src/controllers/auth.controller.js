import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Returns: { token, user } on success, 401 on bad credentials.
 * We return the same generic message for "unknown email" and "wrong password"
 * so the endpoint doesn't leak which emails exist.
 */
export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: { id: user._id, email: user.email, name: user.name },
  });
}

/**
 * GET /api/auth/me  (protected)
 * Lets the frontend confirm a stored token is still valid on load.
 */
export async function me(req, res) {
  const user = await User.findById(req.user.sub).select('email name');
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.json({ user });
}
