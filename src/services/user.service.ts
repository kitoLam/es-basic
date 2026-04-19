import { userRepository } from '../repositories/user.repository';
import { User } from '../models/user.model';
import { IsNull } from 'typeorm';
import { CreateUserDto } from '../schema/user/user.request';
import { ConflictRequestError } from '../core/error';

/**
 * UserService (Demo)
 * Handles all business logic of the system related to User.
 */
export class UserService {
  
  /**
   * Get list of users
   */
  async getAllUsers(): Promise<User[]> {
    const users = await userRepository.findMany({ 
      where: {deletedAt: IsNull()}
    });
    return users;
  }

  async createUser(userDto: CreateUserDto): Promise<User> {
    if(await userRepository.exists({ email: userDto.email })) {
      throw new ConflictRequestError('Email already exists');
    }
    return userRepository.createAndSave(userDto);
  }
}

export default new UserService();