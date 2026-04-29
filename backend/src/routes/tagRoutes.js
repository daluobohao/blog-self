import express from 'express';
import { 
  getTags, 
  getTagById, 
  createTag, 
  deleteTag 
} from '../controllers/tagController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', getTags);
router.get('/:id', getTagById);
router.post('/', authenticateToken, createTag);
router.delete('/:id', authenticateToken, deleteTag);

export default router;
