import { Router } from 'express';
import { getChatRooms, startOrCreateRoom, getMessagesByRoom, sendMessage } from '../controllers/chatController';
import { protect } from '../middleware/auth';

const router = Router();

// Apply protect middleware across all routes in chat domain
router.use(protect);

router.get('/rooms', getChatRooms);
router.post('/rooms', startOrCreateRoom);
router.get('/rooms/:roomId/messages', getMessagesByRoom);
router.post('/rooms/:roomId/messages', sendMessage);

export default router;
