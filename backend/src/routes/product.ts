import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  editProduct,
  getProducts,
} from '../controllers/products';
import { validateProduct } from '../middlewares/validations';

const router = Router();

router.get('/', getProducts);
router.post('/', validateProduct, createProduct);
router.patch('/:productId', editProduct);
router.delete('/:productId', deleteProduct);

export default router;
