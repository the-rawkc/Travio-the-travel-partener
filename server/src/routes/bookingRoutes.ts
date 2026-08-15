import { Router } from 'express';
import { createCheckoutSession, confirmCheckoutSession, getBookingsByTrip } from '../controllers/bookingController';
import { protect } from '../middleware/auth';

const router = Router();

// Protect booking operations
router.use(protect);

router.post('/checkout', createCheckoutSession);
router.post('/confirm', confirmCheckoutSession);
router.get('/trip/:tripId', getBookingsByTrip);

export default router;
