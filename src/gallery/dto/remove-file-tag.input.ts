import { Field, ID, InputType } from '@nestjs/graphql';
import { Types } from 'mongoose';

@InputType({ description: 'Input for removing a tag from a file' })
export class RemoveFileTagInput {
  @Field(() => ID, {
    description: 'ID of the file being untagged',
  })
  _id: Types.ObjectId;

  @Field(() => ID, {
    description: 'ID of the tag being removed',
  })
  tagId: Types.ObjectId;

  @Field(() => Boolean, {
    description: 'Whether the upload request is for general access',
    nullable: true,
    defaultValue: undefined,
  })
  isGeneral?: boolean;
}
