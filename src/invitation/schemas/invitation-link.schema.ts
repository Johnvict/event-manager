import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { CONFIG } from 'src/main';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Guest } from './guest.schema';
import { GuestLink } from './guest-link.schema';

@InputType({ description: 'User input' })
@ObjectType({ description: 'User basic data' })
@Schema({ versionKey: false, timestamps: true })
export class InvitationLink extends AbstractDocument {
  @Prop({
    type: String,
    required: true,
    unique: true,
    index: true,
  })
  @Field(() => String!, { description: 'Unique code' })
  code: string;

  @Prop({
    type: Number,
    required: true,
  })
  @Field(() => Int!, {
    description: 'Total number of guests allowed for link',
    defaultValue: 1,
  })
  guestSize: number;

  @Prop({
    type: Number,
    required: true,
  })
  @Field(() => Int!, {
    description: 'Total number of guests allowed for each entry',
    defaultValue: 1,
  })
  guestPerEntry: number;

  @Prop({
    type: Number,
    required: true,
    default: 0,
  })
  @Field(() => Int!, {
    description: 'Total number of guests registered for link',
  })
  guestsRegistered?: number;

  @Prop({
    type: String,
    required: true,
    default: LinkTypeEnum.GUEST,
  })
  @Field(() => LinkTypeEnum!, {
    description: 'Link type',
    defaultValue: LinkTypeEnum.PRIVATE,
  })
  type: LinkTypeEnum;

  @Prop({
    type: String,
    required: true,
    default: LinkStatusEnum.UNUSED,
  })
  @Field(() => LinkStatusEnum!, { description: 'Link status' })
  status: LinkStatusEnum;

  @Field(() => Date, { description: 'Date created' })
  createdAt?: Date;

  @Field(() => Date, { description: 'Date updated' })
  updatedAt?: Date;

  guestLinks?: GuestLink[];
  guests?: Guest[];
  inviteUrl?: string;
}

export const InvitationLinkSchema =
  SchemaFactory.createForClass(InvitationLink);

InvitationLinkSchema.set('toObject', { virtuals: true });
InvitationLinkSchema.set('toJSON', { virtuals: true });

InvitationLinkSchema.virtual('guests', {
  ref: 'Guest',
  localField: '_id',
  foreignField: 'invitationLinkId',
  justOne: false,
});

InvitationLinkSchema.virtual('guestLinks', {
  ref: 'GuestLink',
  localField: '_id',
  foreignField: 'invitationLinkId',
  justOne: false,
});

InvitationLinkSchema.post(/^find/, (docs) => {
  if (Array.isArray(docs)) {
    docs.forEach((doc: InvitationLink) => {
      doc.inviteUrl = `${CONFIG.APP.APP_URL}?invite=${doc.code}`;
    });
  } else {
    if (docs?.code) {
      docs.inviteUrl = `${CONFIG.APP.APP_URL}?invite=${docs.code}`;
    }
  }
});
