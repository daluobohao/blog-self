import express from 'express';
import { 
  getComments, 
  createComment, 
  updateCommentStatus, 
  deleteComment 
} from '../controllers/commentController.js';
import { authenticateToken, optionalAuth } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getComments);
router.post('/', createComment);
router.put('/:id/status', authenticateToken, updateCommentStatus);
router.delete('/:id', authenticateToken, deleteComment);

export default router;
