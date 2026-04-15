import { Router } from 'express';
// import createOrder from '../controllers/order';
import fileMiddleware from '../middlewares/file';
import { uploadFile } from '../controllers/products';
import auth from '../middlewares/auth';

const router = Router();

router.post('/', auth, fileMiddleware.single('file'), uploadFile);

export default router;
