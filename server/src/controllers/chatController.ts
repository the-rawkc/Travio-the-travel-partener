import { Request, Response, NextFunction } from 'express';
import { ChatRoom } from '../models/ChatRoom';
import { Message } from '../models/Message';
import { AppError } from '../middleware/error';
import mongoose from 'mongoose';

// Emit Socket message helper
const emitChatMessage = (req: any, roomId: string, event: string, payload: any) => {
    if (req.io) {
        req.io.to(`room_${roomId}`).emit(event, payload);
    }
};

// Fetch all active chat rooms for current user
export const getChatRooms = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const currentUserId = new mongoose.Types.ObjectId(req.user.id);

        const rooms = await ChatRoom.find({
            participants: currentUserId
        })
            .populate('participants', 'name email avatarUrl')
            .populate('tripId', 'destination startDate endDate')
            .sort({ lastMessageAt: -1 });

        res.status(200).json({
            success: true,
            rooms
        });
    } catch (error) {
        next(error);
    }
};

// Create or get DM room with another traveler
export const startOrCreateRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { recipientId, tripId } = req.body;
        const currentUserId = new mongoose.Types.ObjectId(req.user.id);

        if (tripId) {
            // Case A: Group Chat for a Trip
            if (!mongoose.Types.ObjectId.isValid(tripId)) {
                return next(new AppError('Invalid trip ID', 400));
            }

            let room = await ChatRoom.findOne({ tripId: new mongoose.Types.ObjectId(tripId), isGroup: true });
            if (room) {
                res.status(200).json({ success: true, room });
                return;
            }

            room = new ChatRoom({
                tripId: new mongoose.Types.ObjectId(tripId),
                isGroup: true,
                participants: [currentUserId]
            });
            const saved = await room.save();
            res.status(201).json({ success: true, room: saved });
            return;
        }

        // Case B: DM Room
        if (!recipientId || !mongoose.Types.ObjectId.isValid(recipientId)) {
            return next(new AppError('Invalid recipient user ID', 400));
        }

        const recipientObjectId = new mongoose.Types.ObjectId(recipientId);

        // Find existing room with exactly these 2 participants
        let room = await ChatRoom.findOne({
            isGroup: false,
            participants: { $all: [currentUserId, recipientObjectId] }
        })
            .populate('participants', 'name email avatarUrl');

        if (room) {
            res.status(200).json({ success: true, room });
            return;
        }

        // Create new DM Chat room
        const newRoom = new ChatRoom({
            isGroup: false,
            participants: [currentUserId, recipientObjectId]
        });

        const saved = await newRoom.save();
        const populated = await ChatRoom.findById(saved.id).populate('participants', 'name email avatarUrl');

        res.status(201).json({
            success: true,
            room: populated
        });
    } catch (error) {
        next(error);
    }
};

// Fetch messages of a room
export const getMessagesByRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { roomId } = req.params;
        const currentUserId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(roomId)) {
            return next(new AppError('Invalid Chat Room ID', 400));
        }

        const room = await ChatRoom.findById(roomId);
        if (!room) {
            return next(new AppError('Chat Room not found', 404));
        }

        // Access control: user must be in room
        const inRoom = room.participants.some(p => p.toString() === currentUserId);
        if (!inRoom) {
            return next(new AppError('Access denied to this chat room messages', 403));
        }

        const messages = await Message.find({ roomId })
            .populate('senderId', 'name email avatarUrl')
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            messages
        });
    } catch (error) {
        next(error);
    }
};

// Send message to room
export const sendMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { roomId } = req.params;
        const { content, messageType, mediaUrl } = req.body;
        const currentUserId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(roomId)) {
            return next(new AppError('Invalid Chat Room ID', 400));
        }

        if (!content || !content.trim()) {
            return next(new AppError('Message content cannot be blank', 405));
        }

        const room = await ChatRoom.findById(roomId);
        if (!room) {
            return next(new AppError('Chat Room not found', 404));
        }

        // Access control
        const inRoom = room.participants.some(p => p.toString() === currentUserId);
        if (!inRoom) {
            return next(new AppError('Only room participants can message', 403));
        }

        const newMessage = new Message({
            roomId: new mongoose.Types.ObjectId(roomId),
            senderId: new mongoose.Types.ObjectId(currentUserId),
            content: content.trim(),
            messageType: messageType || 'text',
            mediaUrl: mediaUrl || '',
            readBy: [{ userId: new mongoose.Types.ObjectId(currentUserId) }]
        });

        const saved = await newMessage.save();

        const populated = await Message.findById(saved.id)
            .populate('senderId', 'name email avatarUrl');

        // Update last message timestamp in Chat Room
        room.lastMessageAt = new Date();
        await room.save();

        // Broadcast to WebSocket subscribers
        emitChatMessage(req, roomId, 'new_message', populated);

        res.status(201).json({
            success: true,
            message: populated
        });
    } catch (error) {
        next(error);
    }
};
