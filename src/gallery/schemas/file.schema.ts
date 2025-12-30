import { Field, HideField, InputType, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Time } from 'src/common/enums/constants.enum';
import { GuestResponse } from 'src/invitation/entities/guest.response';
import { Guest } from 'src/invitation/schemas/guest.schema';
import { CONFIG } from 'src/main';
import { AbstractDocument } from '../../common/database/abstract.schema';

@InputType({ description: 'Gallery file input' })
@ObjectType({ description: 'Gallery file object' })
@Schema({ versionKey: false, timestamps: true })
export class File extends AbstractDocument {
  @Prop({
    type: String,
    required: true,
  })
  @Field(() => String, { description: 'File URL' })
  url: string;

  @Prop({
    type: String,
    required: false,
  })
  @Field(() => String, {
    description: 'File upload pre-signed URL',
    nullable: true,
  })
  uploadUrl?: string;

  @Prop({
    type: Boolean,
    required: true,
    default: false,
  })
  @Field(() => Boolean!, { description: 'If file is general' })
  isGeneral: boolean;

  @Prop({
    type: Boolean,
    default: false,
  })
  @Field(() => Boolean!, { description: 'If file uploaded' })
  isConfirmed: boolean;

  @Prop({
    ref: 'Guest',
    type: Array<Types.ObjectId>,
    default: [],
  })
  tagIds?: Types.ObjectId[];

  @Field(() => Date, { description: 'Date created' })
  createdAt?: Date;

  @Field(() => Date, { description: 'Date updated' })
  updatedAt?: Date;

  @Prop({ type: Date, required: false, default: null })
  @HideField()
  deletedAt?: Date;

  @Field(() => [GuestResponse], {
    description: 'Tagged guests for the file',
    defaultValue: [],
  })
  tags?: Guest[];
}

export const FileSchema = SchemaFactory.createForClass(File);

FileSchema.set('toObject', { virtuals: true });
FileSchema.set('toJSON', { virtuals: true });
FileSchema.index({ deletedAt: 1 }, { expires: Time.TEN_MINUTES });

FileSchema.virtual('tags', {
  ref: 'Guest',
  localField: 'tagIds',
  foreignField: '_id',
  justOne: false,
});

FileSchema.post(/^find/, (docs) => {
  const url = `https://s3.${CONFIG.AWS.REGION}.amazonaws.com/${CONFIG.AWS.S3_BUCKET_NAME}/gallery/FILE_NAME.jpg`;
  if (Array.isArray(docs)) {
    docs.forEach((doc: File) => {
      doc.url = url.replace('FILE_NAME', doc.url);
    });
  } else {
    if (docs?.url) {
      docs.url = url.replace('FILE_NAME', docs.url);
    }
  }
});
