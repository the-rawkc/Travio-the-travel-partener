import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly isOperational: boolean;

    constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;

        Error.captureStackTrace(this, this.constructor);
    }
}

export const errorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    console.error(`[Error] - Status: ${statusCode} | Message: ${message}`);
    if (err.stack) {
        console.error(err.stack);
    }

    // Handle specific MongoDB errors
    if (err.name === 'ValidationError') {
        res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: err.message,
        });
        return;
    }

    if (err.code === 11000) {
        res.status(400).json({
            success: false,
            error: 'Duplicate Key Error',
            message: 'A record with this email or identity already exists.',
        });
        return;
    }

    res.status(statusCode).json({
        success: false,
        error: err.isOperational ? err.name || 'Application Error' : 'Server Error',
        message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    });
};
