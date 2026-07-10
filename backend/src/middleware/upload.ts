import multer from 'multer';
import { env } from '../config/env.js';

const CSV_MIME_TYPES = new Set([
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
  'text/plain',
  'application/octet-stream',
]);

export const uploadCsv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    const isCsvExtension = file.originalname.toLowerCase().endsWith('.csv');
    const isCsvMime = CSV_MIME_TYPES.has(file.mimetype);
    if (isCsvExtension || isCsvMime) {
      cb(null, true);
      return;
    }
    cb(new Error('Only .csv files are allowed.'));
  },
}).single('file');
