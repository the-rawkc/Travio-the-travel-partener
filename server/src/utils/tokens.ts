import { Response } from 'express';
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.JWT_SECRET || 'travio_jwt_access_secret_development_only_123!';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'travio_jwt_refresh_secret_development_only_123!';

export const generateAccessToken = (userId: string, email: string): string => {
    return jwt.sign({ id: userId, email }, ACCESS_SECRET, {
        expiresIn: '15m', // Access token expires in 15 minutes
    });
};

export const generateRefreshToken = (userId: string, email: string): string => {
    return jwt.sign({ id: userId, email }, REFRESH_SECRET, {
        expiresIn: '7d', // Refresh token expires in 7 days
    });
};

export const sendRefreshTokenCookie = (res: Response, token: string): void => {
    res.cookie('refreshToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });
};
