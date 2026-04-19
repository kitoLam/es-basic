import { Request, Response, NextFunction } from 'express';
import { AppError } from '../core/error';

export const errorMiddleware = (
    err: Error | AppError,
    req: Request,
    res: Response,
    _next: NextFunction
) => {
    console.error('ERROR:', err);
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }
    res.status(500).json({
        success: false,
        message: 'Internal server error',
    });
};
