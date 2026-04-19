import * as jwt from 'jsonwebtoken';
import { UnauthorizedRequestError } from '../core/error';
import { userRepository } from '../repositories/user.repository';
import { IsNull } from 'typeorm';
class TokenService {
  verifyToken = (token: string) => {
    try {
      const decodedPayload = jwt.decode(token) as jwt.JwtPayload;
      const userId = decodedPayload.userId;
      const foundUser = userRepository.findOne({
        id: userId,
        deletedAt: IsNull(),
      });
      return foundUser;
    } catch (error) {
      throw new UnauthorizedRequestError('Invalid token');
    }
  }
}

export default new TokenService();