import { Router } from 'express';
import { getPotentialMatches, registerSwipeAction } from '../controllers/matchController';
import { protect } from '../middleware/auth';

const router = Router();

// Apply protect middleware across all routes in match domain
router.use(protect);

router.get('/potential', getPotentialMatches);
router.post('/swipe', registerSwipeAction);

export default router;
