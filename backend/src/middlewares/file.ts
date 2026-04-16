import multer from 'multer';

const fileMiddleware = multer({
  dest: 'uploads/',
  limits: { fileSize: 1024 * 1024 },
});

export default fileMiddleware;
