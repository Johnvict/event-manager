import { Field, ID, InputType } from '@nestjs/graphql';
import { Types } from 'mongoose';

@InputType({ description: 'Input for tagging a file with a guest' })
export class TagFileInput {
  @Field(() => [ID], {
    description:
      'IDs of the files being tagged. This enables bulk tagging multiple files at a time',
  })
  ids: Types.ObjectId[];

  @Field(() => [ID], {
    description: 'List of guest IDs tagged to the upload request files',
  })
  tagIds: string[];

  @Field(() => Boolean, {
    description: 'Whether the upload request is for general access',
  })
  isGeneral: boolean;
}
