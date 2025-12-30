import { Field, ID, InputType } from '@nestjs/graphql';
import { Types } from 'mongoose';

@InputType({ description: 'Delete guest input' })
export class DeleteGuestInput {
  @Field(() => ID!, { description: 'The id of the guest to delete' })
  _id: Types.ObjectId;
}
