import { Field, ID, InputType, PartialType } from '@nestjs/graphql';
import { Types } from 'mongoose';
import { User } from '../user.schema';

@InputType({ description: 'Update user input' })
export class UpdateUserInput extends PartialType(User) {
  @Field(() => ID, { description: 'User ID' })
  declare _id: Types.ObjectId;
}
