import multer from 'multer';
import { env } from '../config/env';
import { AppError } from './error.middleware';

const CSV_MIME_TYPES = new Set([
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
]);

export const uploadCsv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isValid =
      CSV_MIME_TYPES.has(file.mimetype) ||
      file.originalname.toLowerCase().endsWith('.csv');
    if (!isValid) {
      cb(new AppError(400, 'Only .csv files are supported'));
      return;
    }
    cb(null, true);
  },
}).single('file');