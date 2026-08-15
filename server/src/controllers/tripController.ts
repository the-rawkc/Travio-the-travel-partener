import { Request, Response, NextFunction } from 'express';
import { Trip } from '../models/Trip';
import { User } from '../models/User';
import { AppError } from '../middleware/error';
import mongoose from 'mongoose';

// Trip population helper
const populateTrip = async (trip: any) => {
    return await trip.populate([
        { path: 'creatorId', select: 'name email avatarUrl' },
        { path: 'members.userId', select: 'name email avatarUrl' },
        { path: 'checklist.assignedTo', select: 'name email avatarUrl' }
    ]);
};

// Emit Socket sync helper
const emitTripUpdate = (req: any, tripId: string, event: string, payload: any) => {
    if (req.io) {
        req.io.to(`trip_${tripId}`).emit(event, payload);
        req.io.to(`trip_${tripId}`).emit('trip_updated', payload);
    }
};

export const createTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const {
            destination,
            startDate,
            endDate,
            budget,
            maxMembers,
            description,
            isPrivate
        } = req.body;

        if (!destination || !startDate || !endDate || budget === undefined || maxMembers === undefined) {
            return next(new AppError('Missing required trip details', 400));
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return next(new AppError('Invalid trip dates provided', 400));
        }

        if (start > end) {
            return next(new AppError('Start date must occur before or on the end date', 400));
        }

        const newTrip = new Trip({
            creatorId: req.user.id,
            destination,
            startDate: start,
            endDate: end,
            budget,
            maxMembers,
            description: description || '',
            isPrivate: !!isPrivate,
            members: [
                {
                    userId: req.user.id,
                    role: 'creator',
                },
            ],
            activities: [],
            checklist: [],
        });

        const savedTrip = await newTrip.save();
        const populated = await populateTrip(savedTrip);

        res.status(201).json({
            success: true,
            message: 'Trip created successfully',
            trip: populated,
        });
    } catch (error) {
        next(error);
    }
};

export const getTrips = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        // Fetches trips where user is a member OR public trips
        const trips = await Trip.find({
            $or: [
                { 'members.userId': req.user.id },
                { isPrivate: false }
            ]
        }).populate('creatorId', 'name email avatarUrl');

        res.status(200).json({
            success: true,
            trips,
        });
    } catch (error) {
        next(error);
    }
};

export const getTripById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError('Invalid trip ID format', 400));
        }

        const trip = await Trip.findById(id)
            .populate('creatorId', 'name email avatarUrl')
            .populate('members.userId', 'name email avatarUrl')
            .populate('checklist.assignedTo', 'name email avatarUrl');

        if (!trip) {
            return next(new AppError('Trip details not found', 404));
        }

        // Access control: if private, must be member
        const isMember = trip.members.some(m => {
            const memberId = (m.userId as any)?._id || (m.userId as any)?.id || m.userId;
            return memberId.toString() === req.user?.id;
        });
        if (trip.isPrivate && !isMember) {
            return next(new AppError('This trip dashboard is private', 403));
        }

        res.status(200).json({
            success: true,
            trip,
        });
    } catch (error) {
        next(error);
    }
};

export const updateTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id } = req.params;
        const { destination, startDate, endDate, budget, maxMembers, description, isPrivate } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError('Invalid trip ID', 400));
        }

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        // Only Creator / Creator-level members edit trip details
        const member = trip.members.find(m => m.userId.equals(req.user?.id));
        if (!member || (member.role !== 'creator' && member.role !== 'member')) {
            return next(new AppError('Only active members can edit trip header controls', 403));
        }

        if (destination !== undefined) trip.destination = destination;
        if (description !== undefined) trip.description = description;
        if (isPrivate !== undefined) trip.isPrivate = !!isPrivate;
        if (budget !== undefined) trip.budget = budget;
        if (maxMembers !== undefined) trip.maxMembers = maxMembers;

        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            if (start > end) {
                return next(new AppError('Start date must match timeline limits', 400));
            }
            trip.startDate = start;
            trip.endDate = end;
        }

        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'trip_details_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError('Invalid trip ID', 400));
        }

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        if (!trip.creatorId.equals(req.user.id)) {
            return next(new AppError('Only the trip owner can delete it', 403));
        }

        await Trip.deleteOne({ _id: id });
        if (req.io) {
            req.io.to(`trip_${id}`).emit('trip_deleted', { id });
        }

        res.status(200).json({
            success: true,
            message: 'Trip deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};

export const joinTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError('Invalid trip ID', 400));
        }

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        // Check if already in trip
        const isMember = trip.members.some(m => m.userId.equals(req.user?.id));
        if (isMember) {
            return next(new AppError('You are already connected to this trip plan', 400));
        }

        // Check availability limit
        const activeCount = trip.members.filter(m => m.role !== 'pending').length;
        if (activeCount >= trip.maxMembers) {
            return next(new AppError('This trip member capacity has been reached', 400));
        }

        // Public trip allows immediate join, private trip sets pending status
        const assignedRole = trip.isPrivate ? 'pending' : 'member';
        trip.members.push({
            userId: new mongoose.Types.ObjectId(req.user.id),
            role: assignedRole,
        });

        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'member_joined', updated);

        res.status(200).json({
            success: true,
            message: assignedRole === 'member' ? 'Joined trip successfully' : 'Request to join submitted to owner',
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

// Activity Builders
export const addActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        const { day, time, description, estimatedCost } = req.body;

        if (!description) {
            return next(new AppError('Activity description is required', 400));
        }

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        trip.activities.push({
            day: Number(day) || 1,
            time: time || '',
            description,
            estimatedCost: Number(estimatedCost) || 0,
        });

        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'itinerary_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

export const updateActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id, activityId } = req.params;
        const { day, time, description, estimatedCost } = req.body;

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        const activity = (trip.activities as any).id(activityId);
        if (!activity) {
            return next(new AppError('Activity not found', 404));
        }

        if (day !== undefined) activity.day = Number(day);
        if (time !== undefined) activity.time = time;
        if (description !== undefined) activity.description = description;
        if (estimatedCost !== undefined) activity.estimatedCost = Number(estimatedCost);

        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'itinerary_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id, activityId } = req.params;

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        const activity = (trip.activities as any).id(activityId);
        if (!activity) {
            return next(new AppError('Activity not found', 404));
        }

        activity.deleteOne();
        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'itinerary_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

// Checklist Controllers
export const addChecklistItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        const { title, assignedTo } = req.body;

        if (!title || !title.trim()) {
            return next(new AppError('Item title is required', 400));
        }

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        const assignedId = assignedTo && mongoose.Types.ObjectId.isValid(assignedTo)
            ? new mongoose.Types.ObjectId(assignedTo)
            : undefined;

        trip.checklist.push({
            title: title.trim(),
            isCompleted: false,
            assignedTo: assignedId,
        });

        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'checklist_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

export const toggleChecklistItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id, itemId } = req.params;

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        const item = (trip.checklist as any).id(itemId);
        if (!item) {
            return next(new AppError('Checklist item not found', 404));
        }

        item.isCompleted = !item.isCompleted;

        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'checklist_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteChecklistItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id, itemId } = req.params;

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        const item = (trip.checklist as any).id(itemId);
        if (!item) {
            return next(new AppError('Checklist item not found', 404));
        }

        item.deleteOne();
        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'checklist_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};

// Member management
export const manageMember = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id } = req.params;
        const { userId, role, action } = req.body; // action: 'update' | 'dismiss'

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return next(new AppError('Invalid target user ID', 400));
        }

        const trip = await Trip.findById(id);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        // Only creator can manage member lists
        if (!trip.creatorId.equals(req.user.id)) {
            return next(new AppError('Only the trip owner can manage members list', 403));
        }

        const memberIdx = trip.members.findIndex(m => m.userId.equals(userId));
        if (memberIdx === -1) {
            return next(new AppError('Member not associated to this trip', 404));
        }

        if (action === 'dismiss') {
            trip.members.splice(memberIdx, 1);
        } else {
            if (role && ['creator', 'member', 'pending'].includes(role)) {
                trip.members[memberIdx].role = role;
            }
        }

        const saved = await trip.save();
        const updated = await populateTrip(saved);
        emitTripUpdate(req, id, 'members_list_updated', updated);

        res.status(200).json({
            success: true,
            trip: updated,
        });
    } catch (error) {
        next(error);
    }
};
