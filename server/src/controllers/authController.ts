import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { AppError } from '../middleware/error';
import {
    generateAccessToken,
    generateRefreshToken,
    sendRefreshTokenCookie,
} from '../utils/tokens';

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { name, email, password } = req.body;

    try {
        if (!name || !email || !password) {
            return next(new AppError('Full name, email and password are required', 400));
        }

        if (password.length < 8) {
            return next(new AppError('Password must be at least 8 characters long', 400));
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return next(new AppError('A user with this email address already exists', 400));
        }

        // Create user. Note: Pre-save hook will hash passwordHash
        const newUser = new User({
            name,
            email,
            passwordHash: password,
        });

        const savedUser = await newUser.save();

        // Generate tokens
        const accessToken = generateAccessToken(savedUser.id, savedUser.email);
        const refreshToken = generateRefreshToken(savedUser.id, savedUser.email);

        // Save hashed refresh token to user record
        const salt = await bcrypt.genSalt(10);
        savedUser.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
        await savedUser.save();

        // Send refreshToken in cookie
        sendRefreshTokenCookie(res, refreshToken);

        res.status(201).json({
            success: true,
            accessToken,
            user: {
                id: savedUser.id,
                name: savedUser.name,
                email: savedUser.email,
                verified: savedUser.verified,
                role: savedUser.role,
                createdAt: savedUser.createdAt,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return next(new AppError('Email and password are required', 400));
        }

        // Find user and select passwordHash explicit
        const user = await User.findOne({ email }).select('+passwordHash');
        if (!user) {
            return next(new AppError('Invalid email credentials or password', 401));
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return next(new AppError('Invalid email credentials or password', 401));
        }

        // Generate tokens
        const accessToken = generateAccessToken(user.id, user.email);
        const refreshToken = generateRefreshToken(user.id, user.email);

        // Update refresh token hash in database
        const salt = await bcrypt.genSalt(10);
        user.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
        await user.save();

        // Send cookie
        sendRefreshTokenCookie(res, refreshToken);

        res.status(200).json({
            success: true,
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                verified: user.verified,
                role: user.role,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (refreshToken) {
            // Decode user from refresh token to clear db hash
            try {
                const decoded: any = jwtVerifyMock(refreshToken);
                if (decoded && decoded.id) {
                    const user = await User.findById(decoded.id);
                    if (user) {
                        user.refreshTokenHash = undefined;
                        await user.save();
                    }
                }
            } catch (err) {
                // Suppress decode error on logout
            }
        }

        // Clear client cookie
        res.clearCookie('refreshToken', {
            httpOnly: true,
            sameSite: 'strict',
        });

        res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (!refreshToken) {
            return next(new AppError('Session expired, please register or sign in', 401));
        }

        let decoded: any;
        try {
            decoded = require('jsonwebtoken').verify(
                refreshToken,
                process.env.JWT_REFRESH_SECRET || 'travio_jwt_refresh_secret_development_only_123!'
            );
        } catch (err) {
            return next(new AppError('Invalid refresh session credentials', 401));
        }

        const user = await User.findById(decoded.id).select('+refreshTokenHash');
        if (!user || !user.refreshTokenHash) {
            return next(new AppError('Failed user session verification', 401));
        }

        // Verify token hash matches DB
        const isMatched = await bcrypt.compare(refreshToken, user.refreshTokenHash);
        if (!isMatched) {
            return next(new AppError('Session context has been revoked', 401));
        }

        // Perform Token Rotation: generate new access and refresh
        const newAccessToken = generateAccessToken(user.id, user.email);
        const newRefreshToken = generateRefreshToken(user.id, user.email);

        const salt = await bcrypt.genSalt(10);
        user.refreshTokenHash = await bcrypt.hash(newRefreshToken, salt);
        await user.save();

        sendRefreshTokenCookie(res, newRefreshToken);

        res.status(200).json({
            success: true,
            accessToken: newAccessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                verified: user.verified,
                role: user.role,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { email } = req.body;

    try {
        if (!email) {
            return next(new AppError('Email address is required', 400));
        }

        const user = await User.findOne({ email });
        if (!user) {
            // Prevent email enumeration attacks: return generic success but log locally
            console.log(`[Forgot Password] Requested for non-existent email: ${email}`);
            res.status(200).json({
                success: true,
                message: 'If a user matches this email, a reset password token was generated.',
            });
            return;
        }

        // Create random reset token
        const resetToken = crypto.randomBytes(20).toString('hex');

        // Hash token and set on schema fields
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');

        // Set expiration to 1 hour from now
        user.resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000);
        await user.save();

        // In local development, log the reset token to the server console.
        console.log('\n=======================================');
        console.log(`[PASSWORD RESET REQUESTED FOR]: ${email}`);
        console.log(`Reset Token: ${resetToken}`);
        console.log(`POST /api/v1/auth/reset-password with keys: { token: "${resetToken}", password: "new_password" }`);
        console.log('=======================================\n');

        res.status(200).json({
            success: true,
            message: 'Password reset token has been registered.',
            developmentResetToken: resetToken, // Handed back for developers convenience
        });
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { token, password } = req.body;

    try {
        if (!token || !password) {
            return next(new AppError('Reset token and new password are required', 400));
        }

        if (password.length < 8) {
            return next(new AppError('Password must be at least 8 characters long', 400));
        }

        // Hash incoming raw token to query match DB
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: new Date() },
        });

        if (!user) {
            return next(new AppError('Reset token is invalid or has expired', 400));
        }

        // Set new password
        user.passwordHash = password; // Pre-save hook will hash
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        user.refreshTokenHash = undefined; // Force logout other sessions

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password was updated successfully. Please sign in.',
        });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('User session context not found', 404));
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                avatarUrl: user.avatarUrl,
                languages: user.languages,
                travelStyle: user.travelStyle,
                interests: user.interests,
                verified: user.verified,
                role: user.role,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Helper mock decoder to clear db tokens on logout safely
function jwtVerifyMock(token: string): any {
    try {
        return require('jsonwebtoken').verify(
            token,
            process.env.JWT_REFRESH_SECRET || 'travio_jwt_refresh_secret_development_only_123!'
        );
    } catch (err) {
        return null;
    }
}
