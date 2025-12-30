import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { CONFIG } from 'src/main';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Guest } from './guest.schema';

@InputType({ description: 'User input' })
@ObjectType({ description: 'User basic data' })
@Schema({ versionKey: false, timestamps: true })
export class GuestLink extends AbstractDocument {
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
    required: false,
  })
  @Field(() => String!, { description: 'Invitation Card URL', nullable: true })
  invitationCardUrl?: string;

  @Prop({
    type: String,
    required: true,
    default: LinkTypeEnum.GUEST,
  })
  @Field(() => LinkTypeEnum!, { description: 'Link type' })
  type: LinkTypeEnum;

  @Prop({
    type: String,
    required: true,
    default: LinkStatusEnum.USED,
  })
  @Field(() => LinkStatusEnum!, { description: 'Link status' })
  status: LinkStatusEnum;

  @Field(() => Date, { description: 'Date created' })
  createdAt?: Date;

  @Field(() => Date, { description: 'Date updated' })
  updatedAt?: Date;

  guest?: Guest;
  guestUrl?: string;
}

export const GuestLinkSchema = SchemaFactory.createForClass(GuestLink);

GuestLinkSchema.set('toObject', { virtuals: true });
GuestLinkSchema.set('toJSON', { virtuals: true });

GuestLinkSchema.virtual('guest', {
  ref: 'Guest',
  localField: 'guestId',
  foreignField: '_id',
  justOne: true,
});

GuestLinkSchema.post(/^find/, (docs) => {
  if (Array.isArray(docs)) {
    docs.forEach((doc: GuestLink) => {
      doc.guestUrl = `${CONFIG.APP.APP_URL}?guest=${doc.code}`;
    });
  } else {
    if (docs?.code) {
      docs.guestUrl = `${CONFIG.APP.APP_URL}?guest=${docs.code}`;
    }
  }
});
