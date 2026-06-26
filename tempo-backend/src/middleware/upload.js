import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { ensureUploadDirs, persistUploadedFile, toLocalUploadPath } from '../utils/storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.join(__dirname, '../../uploads');

ensureUploadDirs();

const storage = multer.diskStorage({
  destination(req, _file, cb) {
    const subfolder = req.uploadSubfolder || 'misc';
    const dir = path.join(uploadsRoot, subfolder);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(_req, file, cb) {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${unique}${ext}`);
  },
});

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|gif|webp|avif|heic|heif|mp4|webm|mov)$/i;
const ALLOWED_MIMETYPES =
  /^(image\/(jpeg|png|gif|webp|avif|heic|heif)|video\/(mp4|webm|quicktime))$/i;

function fileFilter(_req, file, cb) {
  const extOk = ALLOWED_EXTENSIONS.test(path.extname(file.originalname));
  const mimeOk = ALLOWED_MIMETYPES.test(file.mimetype);
  if (extOk || mimeOk) {
    cb(null, true);
  } else {
    cb(new Error('Only image and video files are allowed'));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 },
});

export function setUploadFolder(folder) {
  return (req, _res, next) => {
    req.uploadSubfolder = folder;
    next();
  };
}

export function toUploadPath(subfolder, filename) {
  return toLocalUploadPath(subfolder, filename);
}

/** Resolve multer files to stored paths (local or S3). Mutates req.files paths. */
export async function resolveUploadedFiles(req) {
  const subfolder = req.uploadSubfolder || 'misc';
  const files = req.files;
  if (!files) return;

  for (const fieldFiles of Object.values(files)) {
    for (const file of fieldFiles) {
      file.storedPath = await persistUploadedFile({
        subfolder,
        filename: file.filename,
        mimetype: file.mimetype,
      });
    }
  }
}

export function middlewareResolveUploads(req, res, next) {
  resolveUploadedFiles(req).then(() => next()).catch(next);
}

export const uploadSettingsFiles = upload.fields([
  { name: 'logo', maxCount: 1 },
  { name: 'qrCodeImage', maxCount: 1 },
  { name: 'heroBackgroundImage', maxCount: 1 },
  { name: 'heroBackgroundVideo', maxCount: 1 },
]);

export const uploadTourImages = upload.fields([
  { name: 'heroImage', maxCount: 1 },
  { name: 'gallery', maxCount: 20 },
  { name: 'video', maxCount: 1 },
]);

export const uploadMainCategoryFiles = upload.fields([
  { name: 'mainImage', maxCount: 1 },
  { name: 'subImages', maxCount: 20 },
  { name: 'videos', maxCount: 5 },
]);

export default upload;
