import { Field, ID, InputType } from '@nestjs/graphql';
import { Types } from 'mongoose';

@InputType({ description: 'Confirmation input for uploaded files' })
export class UploadConfirmInput {
  @Field(() => [ID], {
    description: 'Ids of the files to be confirmed for upload',
  })
  ids: Types.ObjectId[];
}
