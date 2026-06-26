import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.join(__dirname, '../../uploads');

export function isLocalStorage() {
  return env.storageMode !== 's3';
}

export function toLocalUploadPath(subfolder, filename) {
  return `/uploads/${subfolder}/${filename}`;
}

/**
 * Resolve a stored path to a public URL.
 * Local: relative /uploads/... path (served by Express).
 * S3:    full CDN/S3 URL when configured.
 */
export function resolvePublicUrl(storedPath) {
  if (!storedPath) return '';
  if (storedPath.startsWith('http')) return storedPath;

  if (env.storageMode === 's3' && env.s3PublicUrl) {
    const key = storedPath.replace(/^\/uploads\//, '');
    return `${env.s3PublicUrl.replace(/\/$/, '')}/${key}`;
  }

  return storedPath;
}

/**
 * After Multer writes a file locally, optionally mirror to S3.
 * S3 upload is stubbed until AWS credentials are configured.
 */
export async function persistUploadedFile({ subfolder, filename, mimetype }) {
  const relativePath = toLocalUploadPath(subfolder, filename);

  if (isLocalStorage()) {
    return relativePath;
  }

  const localFile = path.join(uploadsRoot, subfolder, filename);

  try {
    const result = await uploadToS3({
      localFile,
      key: `${subfolder}/${filename}`,
      contentType: mimetype,
    });
    return result.url;
  } catch (err) {
    console.error('[Storage] S3 upload failed, keeping local file:', err.message);
    return relativePath;
  }
}

async function uploadToS3({ localFile, key, contentType }) {
  if (!env.s3Bucket || !env.s3AccessKey || !env.s3SecretKey) {
    console.log(`[S3 stub] Would upload s3://${env.s3Bucket || 'bucket'}/${key} (${contentType})`);
    const base = env.s3PublicUrl || `https://${env.s3Bucket}.s3.${env.s3Region}.amazonaws.com`;
    return { url: `${base.replace(/\/$/, '')}/${key}`, stub: true };
  }

  // Real @aws-sdk/client-s3 integration goes here when credentials are ready.
  // const client = new S3Client({ region: env.s3Region, credentials: { ... } });
  // await client.send(new PutObjectCommand({ Bucket: env.s3Bucket, Key: key, Body: fs.createReadStream(localFile) }));

  console.log(`[S3 stub] SDK not installed — would upload ${key}`);
  const base = env.s3PublicUrl || `https://${env.s3Bucket}.s3.${env.s3Region}.amazonaws.com`;
  return { url: `${base.replace(/\/$/, '')}/${key}`, stub: true };
}

export function ensureUploadDirs() {
  for (const dir of ['settings', 'tours', 'main-categories', 'misc']) {
    fs.mkdirSync(path.join(uploadsRoot, dir), { recursive: true });
  }
}
