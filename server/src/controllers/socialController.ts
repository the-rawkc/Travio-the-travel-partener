import { Request, Response, NextFunction } from 'express';
import { SocialPost } from '../models/SocialPost';
import { AppError } from '../middleware/error';
import mongoose from 'mongoose';

// Fetch all feed posts
export const getPosts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const posts = await SocialPost.find()
            .populate('creatorId', 'name email avatarUrl')
            .populate('comments.userId', 'name avatarUrl')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            posts,
        });
    } catch (error) {
        next(error);
    }
};

// Create a new social loop post
export const createPost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { content, mediaUrl } = req.body;

        if (!content || !content.trim()) {
            return next(new AppError('Post content cannot be empty', 400));
        }

        const newPost = new SocialPost({
            creatorId: new mongoose.Types.ObjectId(req.user.id),
            content: content.trim(),
            mediaUrl: mediaUrl || '',
            likes: [],
            comments: [],
        });

        const saved = await newPost.save();
        const populated = await SocialPost.findById(saved.id)
            .populate('creatorId', 'name email avatarUrl');

        res.status(201).json({
            success: true,
            post: populated,
        });
    } catch (error) {
        next(error);
    }
};

// Toggle like for a post
export const likePostToggle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { postId } = req.params;
        const currentUserId = new mongoose.Types.ObjectId(req.user.id);

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return next(new AppError('Invalid post ID', 400));
        }

        const post = await SocialPost.findById(postId);
        if (!post) {
            return next(new AppError('Social Post not found', 404));
        }

        const matchIdx = post.likes.findIndex(id => id.toString() === currentUserId.toString());
        let liked = false;

        if (matchIdx > -1) {
            // Already liked -> remove it
            post.likes.splice(matchIdx, 1);
        } else {
            // Not liked -> add it
            post.likes.push(currentUserId);
            liked = true;
        }

        await post.save();

        res.status(200).json({
            success: true,
            liked,
            likesCount: post.likes.length,
        });
    } catch (error) {
        next(error);
    }
};

// Add comment to a post
export const addPostComment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { postId } = req.params;
        const { text } = req.body;

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return next(new AppError('Invalid post ID', 400));
        }

        if (!text || !text.trim()) {
            return next(new AppError('Comment text cannot be empty', 400));
        }

        const post = await SocialPost.findById(postId);
        if (!post) {
            return next(new AppError('Post not found', 404));
        }

        post.comments.push({
            userId: new mongoose.Types.ObjectId(req.user.id),
            text: text.trim(),
            createdAt: new Date(),
        });

        await post.save();

        // Get fully populated comments lists
        const updatedPost = await SocialPost.findById(postId)
            .populate('comments.userId', 'name avatarUrl');

        res.status(201).json({
            success: true,
            comments: updatedPost?.comments || [],
        });
    } catch (error) {
        next(error);
    }
};
