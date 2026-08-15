import { Router } from 'express';
import {
    register,
    login,
    logout,
    refresh,
    forgotPassword,
    resetPassword,
    getMe,
} from '../controllers/authController';
import { protect } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Authed protected routes
router.get('/me', protect, getMe);

export default router;
