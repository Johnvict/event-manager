import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Guest } from './guest.schema';

@InputType({ description: 'User input' })
@ObjectType({ description: 'User basic data' })
@Schema({ versionKey: false, timestamps: true })
export class PrintGuestLink extends AbstractDocument {
  @Prop({
    type: Types.ObjectId,
    required: false,
    index: true,
    ref: 'Guest',
    unique: true,
    sparse: true, // Allows for unique constraint on null values
  })
  @Field(() => ID!, { description: 'Parent guest ID', nullable: true })
  guestId?: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    unique: true,
    index: true,
  })
  @Field(() => String!, { description: 'Unique code' })
  code: string;

  @Prop({
    type: String,
    required: true,
    default: LinkTypeEnum.PRINT,
  })
  @Field(() => LinkTypeEnum!, { description: 'Link type' })
  type: LinkTypeEnum;

  @Prop({
    type: String,
    required: true,
    default: LinkStatusEnum.PRINTED,
  })
  @Field(() => LinkStatusEnum!, { description: 'Link status' })
  status: LinkStatusEnum;

  @Field(() => Date, { description: 'Date created' })
  createdAt?: Date;

  @Field(() => Date, { description: 'Date updated' })
  updatedAt?: Date;

  guest?: Guest;
}

export const PrintGuestLinkSchema =
  SchemaFactory.createForClass(PrintGuestLink);

PrintGuestLinkSchema.set('toObject', { virtuals: true });
PrintGuestLinkSchema.set('toJSON', { virtuals: true });

PrintGuestLinkSchema.virtual('guest', {
  ref: 'Guest',
  localField: 'guestId',
  foreignField: '_id',
  justOne: true,
});
