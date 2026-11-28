import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

async function userFromHeader(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    return await User.findById(decoded.id);
  } catch {
    return null;
  }
}

export async function protect(req, res, next) {
  const user = await userFromHeader(req);
  if (!user) return res.status(401).json({ message: 'Please sign in to continue' });
  req.user = user;
  next();
}

export async function optionalAuth(req, _res, next) {
  req.user = await userFromHeader(req);
  next();
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
  next();
}
