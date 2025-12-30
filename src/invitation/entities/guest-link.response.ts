import { Field, ObjectType } from '@nestjs/graphql';
import { GuestLink } from '../schemas/guest-link.schema';
import { GuestResponse } from './guest.response';

@ObjectType({ description: 'Guest Link Response' })
export class GuestLinkResponse extends GuestLink {
  @Field(() => String, { description: 'Guest Url' })
  declare guestUrl: string;

  @Field(() => GuestResponse, { description: 'Guest data', nullable: true })
  declare guest?: GuestResponse;
}
