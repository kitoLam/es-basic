import { NextFunction, Request, RequestAuth, RequestAuthMiddleware, Response } from "express";
import { UserRole } from "../configs/enums/user.enum";
import { ForbiddenRequestError } from "../core/error";

export const requireAdminRoles = (allowedRoles: UserRole[]) => {
    return async (req: RequestAuth, res: Response, next: NextFunction) => {
        try {
            const context = req.user;

            if (!allowedRoles.includes(context.role)) {
                throw new ForbiddenRequestError();
            }
            next();
        } catch (error) {
            next(error);
        }
    };
};