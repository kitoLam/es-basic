import { NextFunction, Request, RequestAuthMiddleware, Response } from "express";
import { UnauthorizedRequestError } from "../core/error";
import tokenService from "../services/token.service";

export const authenticateUser = async (
    req: RequestAuthMiddleware,
    _res: Response,
    next: NextFunction
) => {
    try {
        // split Bearer token
        const authorization = req.headers.authorization?.split(' ');
        if (!authorization || authorization.length != 2) {
            throw new UnauthorizedRequestError('Please login to get resources');
        }
        const accessToken = authorization[1].trim();
        const user = await tokenService.verifyToken(accessToken);
        if(!user) {
          throw new UnauthorizedRequestError('User does not exist in the system!');
        }
        req.user = {
          id: user.id,
          role: user.role
        }
        next();
    } catch (error) {
        next(error);
    }
};