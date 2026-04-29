import express from 'express';
import { login, register, getCurrentUser, updateUser, updatePassword } from '../controllers/userController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/me', authenticateToken, getCurrentUser);
router.put('/me', authenticateToken, updateUser);
router.put('/password', authenticateToken, updatePassword);

export default router;
