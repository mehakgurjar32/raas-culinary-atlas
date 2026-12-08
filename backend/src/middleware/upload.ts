import multer from 'multer';
import { AppError } from '../utils/errors';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, WebP, and AVIF images are allowed.', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
});
