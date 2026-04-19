import { Request, Response, NextFunction } from "express";
import userService from "../services/user.service";
import { ApiResponse } from "../core/response";
import { CreateUserDto } from "../schema/user/user.request";

/**
 * UserController
 * Handles HTTP requests, basic validation, and returning responses.
 * Complex business logic and data retrieval should not be handled here.
 */
class UserController {
  /**
   * [GET] /api/users
   */
  async getUsers(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      // Fetch data from Service layer
      const users = await userService.getAllUsers();

      // Return data to frontend
      res.json(ApiResponse.success("Fetch users successfully", users));
    } catch (error) {
      // Pass error to Global Error Middleware (in app.ts)
      next(error);
    }
  }

  async createUser(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const payload = req.body as CreateUserDto;
      const user = await userService.createUser(payload);
      res.json(ApiResponse.success("Create user successfully", user));
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();
