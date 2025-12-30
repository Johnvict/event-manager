import { Field, ID, InputType, Int } from '@nestjs/graphql';
import { Types } from 'mongoose';

@InputType({ description: 'Create upload request input' })
export class UploadRequestInput {
  @Field(() => Int, {
    description: 'Number of files to upload',
    defaultValue: 1,
  })
  count: number;

  @Field(() => [ID], {
    description: 'List of guest IDs tagged to the upload request files',
    defaultValue: [],
  })
  tagIds: Types.ObjectId[];

  @Field(() => Boolean, {
    description: 'Whether the upload request is for general access',
    defaultValue: false,
  })
  isGeneral: boolean;
}
