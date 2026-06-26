import bcrypt from 'bcryptjs';
import { Admin } from '../../models/Admin.js';
import { AdminSession } from '../../models/AdminSession.js';
import { signAdminToken } from '../../utils/jwt.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const { token, jti, expiresAt } = signAdminToken(admin);

    await AdminSession.create({
      adminId: admin._id,
      tokenId: jti,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip || req.socket?.remoteAddress || '',
      expiresAt,
    });

    res.json({
      success: true,
      data: {
        token,
        admin: { id: admin._id, email: admin.email },
        expiresAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await AdminSession.findOneAndUpdate(
      { tokenId: req.admin.jti, adminId: req.admin.id },
      { isRevoked: true }
    );

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.json({
    success: true,
    data: { id: req.admin.id, email: req.admin.email },
  });
}

export async function listSessions(req, res, next) {
  try {
    const sessions = await AdminSession.find({
      adminId: req.admin.id,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .select('userAgent ip createdAt expiresAt');

    const data = sessions.map((s) => ({
      id: s._id,
      userAgent: s.userAgent,
      ip: s.ip,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      isCurrent: s._id.toString() === req.admin.sessionId.toString(),
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function revokeSession(req, res, next) {
  try {
    const session = await AdminSession.findOne({
      _id: req.params.id,
      adminId: req.admin.id,
      isRevoked: false,
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    session.isRevoked = true;
    await session.save();

    res.json({ success: true, message: 'Session revoked' });
  } catch (err) {
    next(err);
  }
}
