import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Trip } from '../models/Trip';
import { Match } from '../models/Match';
import { Booking } from '../models/Booking';
import { AppError } from '../middleware/error';

// Promotes logged user to admin for testing / sandbox purposes
export const promoteToAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        user.role = 'admin';
        await user.save();

        res.status(200).json({
            success: true,
            message: 'User promoted to Admin supervision role successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            }
        });
    } catch (err) {
        next(err);
    }
};

// Revokes admin role of current user
export const demoteToUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        user.role = 'user';
        await user.save();

        res.status(200).json({
            success: true,
            message: 'User demoted to standard traveler role successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            }
        });
    } catch (err) {
        next(err);
    }
};

// Fetch cross-tenant stats metrics
export const getAdminStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // Double check admin role
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const currentUser = await User.findById(req.user.id);
        if (!currentUser || currentUser.role !== 'admin') {
            res.status(403).json({
                success: false,
                message: 'Forbidden: Admin supervision privileges required'
            });
            return;
        }

        const usersCount = await User.countDocuments();
        const tripsCount = await Trip.countDocuments();
        const matchesCount = await Match.countDocuments();
        const bookingsCount = await Booking.countDocuments({ status: 'completed' });

        // Sum revenue
        const completedBookings = await Booking.find({ status: 'completed' });
        const revenue = completedBookings.reduce((sum, b) => sum + (b.price || 0), 0);

        // Travel style aggregation
        const travelStyles = {
            budget: 0,
            luxury: 0,
            backpacker: 0,
            adventure: 0,
            leisure: 0,
        };

        const allUsers = await User.find({}, 'travelStyle');
        allUsers.forEach((u) => {
            if (u.travelStyle) {
                u.travelStyle.forEach((style) => {
                    if (style in travelStyles) {
                        travelStyles[style as keyof typeof travelStyles]++;
                    }
                });
            }
        });

        // Get detailed lists for the administrator registry audit
        const transactionList = await Booking.find()
            .populate('userId', 'name email')
            .populate('tripId', 'destination')
            .sort({ createdAt: -1 })
            .limit(10);

        res.status(200).json({
            success: true,
            stats: {
                usersCount,
                tripsCount,
                matchesCount,
                bookingsCount,
                revenue,
                travelStyles,
            },
            recentTransactions: transactionList,
        });
    } catch (err) {
        next(err);
    }
};
