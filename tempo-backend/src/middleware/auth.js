import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AdminSession } from '../models/AdminSession.js';

export async function authenticateAdmin(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const token = header.slice(7);
    const payload = jwt.verify(token, env.jwtSecret);

    const session = await AdminSession.findOne({
      tokenId: payload.jti,
      adminId: payload.sub,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({ success: false, message: 'Session expired or revoked' });
    }

    req.admin = { id: payload.sub, email: payload.email, sessionId: session._id, jti: payload.jti };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}
