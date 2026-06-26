import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env.js';

export function signAdminToken(admin) {
  const jti = uuidv4();
  const token = jwt.sign(
    { sub: admin._id.toString(), email: admin.email, jti },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  const decoded = jwt.decode(token);
  const expiresAt = new Date(decoded.exp * 1000);

  return { token, jti, expiresAt };
}
