import { Router } from 'express';
import { promoteToAdmin, demoteToUser, getAdminStats } from '../controllers/adminController';
import { protect } from '../middleware/auth';

const router = Router();

// Protect routing
router.use(protect);

router.post('/promote', promoteToAdmin);
router.post('/demote', demoteToUser);
router.get('/stats', getAdminStats);

export default router;
