import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { AppError } from '../middleware/error';
import mongoose from 'mongoose';

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const {
            name,
            bio,
            gender,
            age,
            languages,
            travelStyle,
            interests,
            avatarUrl,
            coverPhotoUrl
        } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        // Update allowable fields
        if (name !== undefined) user.name = name;
        if (bio !== undefined) user.bio = bio;
        if (gender !== undefined) user.gender = gender;
        if (age !== undefined) user.age = age;
        if (languages !== undefined) user.languages = languages;
        if (travelStyle !== undefined) user.travelStyle = travelStyle;
        if (interests !== undefined) user.interests = interests;
        if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
        if (coverPhotoUrl !== undefined) user.coverPhotoUrl = coverPhotoUrl;

        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: updatedUser.id,
                name: updatedUser.name,
                email: updatedUser.email,
                bio: updatedUser.bio,
                gender: updatedUser.gender,
                age: updatedUser.age,
                avatarUrl: updatedUser.avatarUrl,
                coverPhotoUrl: updatedUser.coverPhotoUrl,
                languages: updatedUser.languages,
                travelStyle: updatedUser.travelStyle,
                interests: updatedUser.interests,
                wishlist: updatedUser.wishlist,
                travelHistory: updatedUser.travelHistory,
                verified: updatedUser.verified,
                createdAt: updatedUser.createdAt,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError('Invalid user ID format', 400));
        }

        const user = await User.findById(id)
            .populate('followers', 'name email avatarUrl')
            .populate('following', 'name email avatarUrl');

        if (!user) {
            return next(new AppError('User profile not found', 404));
        }

        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                gender: user.gender,
                age: user.age,
                avatarUrl: user.avatarUrl,
                coverPhotoUrl: user.coverPhotoUrl,
                languages: user.languages,
                travelStyle: user.travelStyle,
                interests: user.interests,
                wishlist: user.wishlist,
                travelHistory: user.travelHistory,
                followers: user.followers,
                following: user.following,
                verified: user.verified,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const followUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const targetId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(targetId)) {
            return next(new AppError('Invalid target user ID format', 400));
        }

        if (req.user.id === targetId) {
            return next(new AppError('You cannot follow yourself!', 400));
        }

        const targetUser = await User.findById(targetId);
        if (!targetUser) {
            return next(new AppError('Target user not found', 404));
        }

        const currentUser = await User.findById(req.user.id);
        if (!currentUser) {
            return next(new AppError('Current user context not found', 450));
        }

        const targetObjectId = new mongoose.Types.ObjectId(targetId);
        const currentObjectId = new mongoose.Types.ObjectId(req.user.id);

        // Check if already following
        if (currentUser.following.some(id => id.equals(targetObjectId))) {
            return next(new AppError('You are already following this user', 400));
        }

        // Add target to following list & add current to target followers list
        currentUser.following.push(targetObjectId);
        targetUser.followers.push(currentObjectId);

        await currentUser.save();
        await targetUser.save();

        res.status(200).json({
            success: true,
            message: `Successfully followed ${targetUser.name}`,
        });
    } catch (error) {
        next(error);
    }
};

export const unfollowUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const targetId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(targetId)) {
            return next(new AppError('Invalid target user ID format', 400));
        }

        const currentUser = await User.findById(req.user.id);
        if (!currentUser) {
            return next(new AppError('Current user context not found', 404));
        }

        const targetUser = await User.findById(targetId);
        if (!targetUser) {
            return next(new AppError('Target user not found', 404));
        }

        const targetObjectId = new mongoose.Types.ObjectId(targetId);
        const currentObjectId = new mongoose.Types.ObjectId(req.user.id);

        // Check if following
        const followingIndex = currentUser.following.findIndex(id => id.equals(targetObjectId));
        if (followingIndex === -1) {
            return next(new AppError('You are not following this user', 400));
        }

        // Remove relationships
        currentUser.following.splice(followingIndex, 1);

        const followerIndex = targetUser.followers.findIndex(id => id.equals(currentObjectId));
        if (followerIndex !== -1) {
            targetUser.followers.splice(followerIndex, 1);
        }

        await currentUser.save();
        await targetUser.save();

        res.status(200).json({
            success: true,
            message: `Successfully unfollowed ${targetUser.name}`,
        });
    } catch (error) {
        next(error);
    }
};

export const toggleWishlist = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { destination } = req.body;
        if (!destination || !destination.trim()) {
            return next(new AppError('Destination name is required', 400));
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        const cleanedDest = destination.trim();
        const index = user.wishlist.indexOf(cleanedDest);

        let isAdded = false;
        if (index === -1) {
            user.wishlist.push(cleanedDest);
            isAdded = true;
        } else {
            user.wishlist.splice(index, 1);
        }

        await user.save();

        res.status(200).json({
            success: true,
            wishlist: user.wishlist,
            message: isAdded
                ? `${cleanedDest} has been added to your wishlist`
                : `${cleanedDest} has been removed from your wishlist`,
        });
    } catch (error) {
        next(error);
    }
};

export const addTravelHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { destination } = req.body;
        if (!destination || !destination.trim()) {
            return next(new AppError('Destination name is required', 400));
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        const cleanedDest = destination.trim();
        if (!user.travelHistory.includes(cleanedDest)) {
            user.travelHistory.push(cleanedDest);
            await user.save();
        }

        res.status(200).json({
            success: true,
            travelHistory: user.travelHistory,
            message: `Successfully added ${cleanedDest} to travel history`,
        });
    } catch (error) {
        next(error);
    }
};
