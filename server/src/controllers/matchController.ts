import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Match } from '../models/Match';
import { AppError } from '../middleware/error';
import mongoose from 'mongoose';

// Fetch potential matches for current user
export const getPotentialMatches = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const currentUserId = new mongoose.Types.ObjectId(req.user.id);
        const currentUser = await User.findById(currentUserId);
        if (!currentUser) {
            return next(new AppError('User profile not found', 404));
        }

        const { destination, budget } = req.query;

        // Get list of user IDs that current user already swiped on
        const swipedRecords = await Match.find({ likerId: currentUserId });
        const swipedUserIds = swipedRecords.map(m => m.likedId);

        // Find potential matches: other users, excluding already swiped users
        const query: any = {
            _id: { $ne: currentUserId, $nin: swipedUserIds }
        };

        const potentialUsers = await User.find(query);

        // Calculate compatibility score for each user
        const matchedProfiles = potentialUsers.map(user => {
            let score = 40; // Base score

            // Check common interests
            const commonInterests = user.interests.filter(i => currentUser.interests.includes(i));
            score += commonInterests.length * 10;

            // Check common travel styles
            const commonStyles = user.travelStyle.filter(s => currentUser.travelStyle.includes(s));
            score += commonStyles.length * 15;

            // Check destination wishlist overlay
            if (destination && typeof destination === 'string') {
                const normalizedDest = destination.toLowerCase().trim();
                const matchedDest = user.wishlist.some(d => d.toLowerCase().includes(normalizedDest));
                if (matchedDest) score += 20;
            } else {
                const commonWishlist = user.wishlist.filter(d => currentUser.wishlist.includes(d));
                score += commonWishlist.length * 10;
            }

            // Cap the compatibility score at 99%
            score = Math.min(score, 99);

            return {
                id: user.id,
                name: user.name,
                email: user.email,
                avatarUrl: user.avatarUrl,
                bio: user.bio,
                gender: user.gender,
                age: user.age,
                languages: user.languages,
                travelStyle: user.travelStyle,
                interests: user.interests,
                wishlist: user.wishlist,
                travelHistory: user.travelHistory,
                compatibility: score
            };
        });

        // Sort by match compatibility score descending
        matchedProfiles.sort((a, b) => b.compatibility - a.compatibility);

        res.status(200).json({
            success: true,
            matches: matchedProfiles
        });
    } catch (error) {
        next(error);
    }
};

// Register a user swipe action (like or dislike)
export const registerSwipeAction = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { targetUserId, status } = req.body; // status: 'liked' | 'disliked'
        const currentUserId = req.user.id;

        if (!targetUserId || !mongoose.Types.ObjectId.isValid(targetUserId)) {
            return next(new AppError('Invalid target traveler ID', 400));
        }

        if (status !== 'liked' && status !== 'disliked') {
            return next(new AppError('Invalid swipe status action', 400));
        }

        // Upsert Match entry
        await Match.findOneAndUpdate(
            { likerId: currentUserId, likedId: targetUserId },
            { status },
            { upsert: true, new: true }
        );

        let isMatch = false;

        if (status === 'liked') {
            // Check if reverse match exists
            const reverseMatch = await Match.findOne({
                likerId: targetUserId,
                likedId: currentUserId,
                status: 'liked'
            });

            if (reverseMatch) {
                isMatch = true;
            }
        }

        res.status(200).json({
            success: true,
            isMatch,
            message: isMatch ? 'It is a Travel Match!' : 'Swipe registered successfully'
        });
    } catch (error) {
        next(error);
    }
};
