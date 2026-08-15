import { Router } from 'express';
import { getPosts, createPost, likePostToggle, addPostComment } from '../controllers/socialController';
import { protect } from '../middleware/auth';

const router = Router();

// Feed posts read does not strictly require auth, but mutating, liking and commenting does.
// Let's require protect across everything to keep social timeline fully private to registered club members!
router.use(protect);

router.get('/posts', getPosts);
router.post('/posts', createPost);
router.post('/posts/:postId/like', likePostToggle);
router.post('/posts/:postId/comment', addPostComment);

export default router;
