const express = require('express');
const multer = require('multer');
const router = express.Router();
const mediaController = require('../controllers/mediaController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');
const { upload, SUBDIRS } = require('../middleware/upload');

const selectUploadDirectory = (req, res, next) => {
  const subdir = req.query.subdir || 'news';
  if (typeof subdir !== 'string' || !SUBDIRS.has(subdir)) {
    return res.status(400).json({ success: false, message: 'Invalid upload directory' });
  }
  req.uploadSubdir = subdir;
  next();
};

const handleImageUpload = (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ success: false, message: error.message });
    }
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  });
};

router.get('/', auth, mediaController.getAll);
router.post('/', auth, csrfProtection, selectUploadDirectory, handleImageUpload, mediaController.upload);
router.delete('/:id', auth, csrfProtection, mediaController.remove);

module.exports = router;
