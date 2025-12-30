import { Field, ObjectType } from '@nestjs/graphql';
import { PaginatedResponse } from 'src/common/entities/paginated.response';
import { Guest } from '../schemas/guest.schema';
import { GuestLinkResponse } from './guest-link.response';

@ObjectType({ description: 'Guest Response' })
export class GuestResponse extends Guest {
  @Field(() => GuestLinkResponse, {
    description: 'Associated Guest Link Response',
    nullable: true,
  })
  declare link?: GuestLinkResponse;
}

@ObjectType()
export class PaginatedGuestResponse extends PaginatedResponse(GuestResponse) {}
