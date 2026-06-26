import dotenv from 'dotenv';

dotenv.config();

const required = ['MONGODB_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];

for (const key of required) {
  if (!process.env[key]) {
    console.warn(`Warning: ${key} is not set in environment`);
  }
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tempo',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@tempo.travel',
  adminPassword: process.env.ADMIN_PASSWORD || 'TempoAdmin@123',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((o) => o.trim()),
  emailEnabled: process.env.EMAIL_ENABLED === 'true',
  adminNotifyEmail: process.env.ADMIN_NOTIFY_EMAIL || '',
  storageMode: process.env.STORAGE_MODE || 'local',
  serveFrontends: process.env.SERVE_FRONTENDS === 'true',
  s3Bucket: process.env.S3_BUCKET || '',
  s3Region: process.env.S3_REGION || 'ap-south-1',
  s3AccessKey: process.env.S3_ACCESS_KEY || '',
  s3SecretKey: process.env.S3_SECRET_KEY || '',
  s3PublicUrl: process.env.S3_PUBLIC_URL || '',
};
