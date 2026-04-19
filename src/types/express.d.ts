import 'express';
import { UserRole } from '../configs/enums/user.enum';
declare module 'express' {
  interface Request {
    validatedQuery?: Record<string, any>,
    validatedBody?: Record<string, any>
  }

  interface RequestAuthMiddleware extends Request {
    user?: {
      id: string,
      role: UserRole
    },
  }
  interface RequestAuth extends Request {
    user: {
      id: string,
      role: UserRole
    },
  }
}
export {};
