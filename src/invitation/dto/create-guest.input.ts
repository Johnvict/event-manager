import { Field, ID, InputType, OmitType } from '@nestjs/graphql';
import { Types } from 'mongoose';
import { Guest } from '../schemas/guest.schema';

@InputType({ description: 'Create guest input' })
export class GuestInput extends OmitType(Guest, [
  '_id',
  'isGifted',
  'isInEvent',
  'isOnBoarded',
  'createdAt',
  'updatedAt',
  'invitationLinkId',
] as const) {}

@InputType({ description: 'Create guest input' })
export class CreateGuestInput {
  @Field(() => [GuestInput!]!, { description: 'Guests data' })
  guests: GuestInput[];

  @Field(() => ID!, { description: 'Invitation link ID' })
  invitationLinkId: Types.ObjectId;
}
