import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './error';

// Extend Express Request interface typesafe
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
            };
            io?: any;
        }
    }
}

export interface IDecodedToken {
    id: string;
    email: string;
    exp: number;
}

export const protect = (req: Request, res: Response, next: NextFunction): void => {
    let token: string | undefined;

    // Retrieve token from Authorization header or cookies if implemented
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next(new AppError('Not authorized, access token missing', 401));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'travio_jwt_access_secret_development_only_123!') as IDecodedToken;

        req.user = {
            id: decoded.id,
            email: decoded.email,
        };

        next();
    } catch (error: any) {
        if (error.name === 'TokenExpiredError') {
            return next(new AppError('Access token has expired', 401));
        }
        return next(new AppError('Not authorized, invalid token signature', 401));
    }
};
