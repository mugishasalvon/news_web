const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const UPLOAD_ROOT = path.resolve(__dirname, '..', '..', 'uploads');
const SUBDIRS = new Set(['news', 'authors', 'categories', 'admins', 'ads', 'stories', 'seasons', 'episodes']);

for (const dir of SUBDIRS) {
  fs.mkdirSync(path.join(UPLOAD_ROOT, dir), { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subdir = req.uploadSubdir;
    if (!SUBDIRS.has(subdir)) {
      return cb(new Error('Invalid upload directory'));
    }

    const dest = path.resolve(UPLOAD_ROOT, subdir);
    if (!dest.startsWith(`${UPLOAD_ROOT}${path.sep}`)) {
      return cb(new Error('Invalid upload directory'));
    }

    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedTypes[ext] || allowedTypes[ext] !== file.mimetype) {
    const error = new Error('Only matching JPG, PNG, and WebP image files are allowed');
    error.status = 415;
    return cb(error, false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = { upload, UPLOAD_ROOT, SUBDIRS };
