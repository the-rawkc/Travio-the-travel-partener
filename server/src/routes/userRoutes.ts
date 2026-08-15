import { Router } from 'express';
import {
    updateProfile,
    getUserProfile,
    followUser,
    unfollowUser,
    toggleWishlist,
    addTravelHistory,
} from '../controllers/userController';
import { protect } from '../middleware/auth';

const router = Router();

// Apply protect middleware across all routes in users domain
router.use(protect);

router.put('/profile', updateProfile);
router.get('/:id', getUserProfile);
router.post('/:id/follow', followUser);
router.post('/:id/unfollow', unfollowUser);
router.post('/wishlist', toggleWishlist);
router.post('/history', addTravelHistory);

export default router;
