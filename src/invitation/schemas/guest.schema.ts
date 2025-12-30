import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IsEmail, IsOptional, Matches } from 'class-validator';
import { Types } from 'mongoose';
import {
  VALIDATION_MESSAGE,
  VALIDATION_PATTERN,
} from '../../common/constants/constants';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { GuestLink } from './guest-link.schema';
import { InvitationLink } from './invitation-link.schema';

@InputType({ description: 'Guest input' })
@ObjectType({ description: 'Guest basic data' })
@Schema({ versionKey: false, timestamps: true })
export class Guest extends AbstractDocument {
  @Prop({
    type: Types.ObjectId,
    required: false,
    index: true,
    ref: 'InvitationLink',
  })
  @Field(() => ID!, {
    description: 'Parent invitation link ID',
    nullable: true,
  })
  invitationLinkId?: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    index: true,
  })
  @Matches(VALIDATION_PATTERN.PHONE, { message: VALIDATION_MESSAGE.PHONE })
  @Field(() => String!, { description: 'User phone number' })
  phone: string;

  @Prop({
    type: String,
    required: true,
  })
  @Field(() => String, { description: 'Guest title' })
  title: string;

  @Prop({
    type: String,
    required: true,
  })
  @Field(() => String, { description: 'Guest first name' })
  firstName: string;

  @Prop({
    type: String,
    required: true,
  })
  @Field(() => String, { description: 'Guest last name' })
  lastName: string;

  @Prop({
    type: String,
    required: true,
  })
  first3Letters: string;

  @Prop({
    type: String,
    required: false,
  })
  @Field(() => String!, { description: 'Guest email', nullable: true })
  @IsOptional()
  @IsEmail({}, { message: VALIDATION_MESSAGE.EMAIL })
  email?: string;

  @Prop({
    type: Boolean,
    required: true,
    default: false,
  })
  @Field(() => Boolean!, { description: 'If guest is on boarded' })
  isOnBoarded?: boolean;

  @Prop({
    type: Boolean,
    required: true,
    default: false,
  })
  @Field(() => Boolean!, { description: 'If guest is in event' })
  isInEvent?: boolean;

  @Prop({
    type: Boolean,
    required: true,
    default: false,
  })
  @Field(() => Boolean!, { description: 'If guest is gifted' })
  isGifted?: boolean;

  @Field(() => Date, { description: 'Date created' })
  createdAt?: Date;

  @Field(() => Date, { description: 'Date updated' })
  updatedAt?: Date;

  link?: GuestLink;
  invitationLink?: InvitationLink;

  @Prop({
    type: Boolean,
    required: false,
    default: false,
  })
  thankYouEmailSent?: boolean;
}

export const GuestSchema = SchemaFactory.createForClass(Guest);

GuestSchema.set('toObject', { virtuals: true });
GuestSchema.set('toJSON', { virtuals: true });

GuestSchema.virtual('link', {
  ref: 'GuestLink',
  localField: '_id',
  foreignField: 'guestId',
  justOne: true,
});

GuestSchema.virtual('invitationLink', {
  ref: 'InvitationLink',
  localField: 'invitationLinkId',
  foreignField: '_id',
  justOne: true,
});
