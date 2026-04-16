import { Router } from 'express';
import {
  createUser, getCurrentUser, login, logout,
  refreshAccessToken,
} from '../controllers/auth';
import auth from '../middlewares/auth';

const router = Router();

router.post('/login', login);
router.post('/register', createUser);
router.get('/user', auth, getCurrentUser);
router.get('/logout', logout);
router.get('/token', refreshAccessToken);

export default router;
