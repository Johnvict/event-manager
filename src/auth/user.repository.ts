import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { compare } from 'bcryptjs';
import { Model } from 'mongoose';
import { AbstractRepository } from 'src/common/database/abstract.repository';
import { User } from './user.schema';

@Injectable()
export class UserRepository extends AbstractRepository<User> {
  protected readonly logger = new Logger(UserRepository.name);
  constructor(
    @InjectModel(User.name)
    readonly userModel: Model<User>,
  ) {
    super(userModel);
  }

  async isPasswordCorrect(
    providedPassword: string,
    userPassword: string,
  ): Promise<boolean> {
    return await compare(providedPassword, userPassword);
  }
}
