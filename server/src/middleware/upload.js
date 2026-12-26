import multer from 'multer';
import path from 'path';
import { env } from '../config/env.js';

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

const DOCUMENT_EXTENSIONS = new Set(['.pdf', '.docx', '.txt']);

const memoryStorage = multer.memoryStorage();

function createValidationError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

const imageUploader = multer({
  storage: memoryStorage,
  limits: {
    fileSize: env.maxImageSizeMb * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!IMAGE_MIME_TYPES.has(file.mimetype)) {
      return cb(
        createValidationError(
          'Unsupported image format. Allowed formats: JPEG, PNG, WEBP, GIF.'
        )
      );
    }
    cb(null, true);
  },
});

const documentUploader = multer({
  storage: memoryStorage,
  limits: {
    fileSize: env.maxDocumentSizeMb * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (
      !DOCUMENT_MIME_TYPES.has(file.mimetype) &&
      !DOCUMENT_EXTENSIONS.has(ext)
    ) {
      return cb(
        createValidationError(
          'Unsupported document format. Allowed formats: PDF, DOCX, TXT.'
        )
      );
    }
    cb(null, true);
  },
});

function wrapUpload(middleware) {
  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (!err) return next();

      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Uploaded file exceeds the maximum allowed size limit.',
          });
        }
        return res.status(400).json({
          success: false,
          message: `Upload error: ${err.message}`,
        });
      }

      return res.status(err.statusCode || 400).json({
        success: false,
        message: err.message || 'Invalid file upload.',
      });
    });
  };
}

export const handleImageUpload = wrapUpload(imageUploader.single('image'));
export const handleDocumentUpload = wrapUpload(
  documentUploader.single('document')
);
