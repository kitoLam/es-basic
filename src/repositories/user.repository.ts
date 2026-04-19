import { IsNull, Repository } from 'typeorm';
import { AppDataSource } from '../configs/database/db.config';
import { User } from '../models/user.model';
import { BaseRepository } from '../configs/shared/repository/base.repository';

export class UserRepository extends BaseRepository<User> {
  constructor() {
    const userRepo = AppDataSource.getRepository(User);
    super(userRepo);
  }

}

export const userRepository = new UserRepository();
