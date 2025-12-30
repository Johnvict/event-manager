import { Field, ObjectType } from '@nestjs/graphql';
import { PaginatedResponse } from 'src/common/entities/paginated.response';
import { InvitationLink } from '../schemas/invitation-link.schema';
import { GuestResponse } from './guest.response';

@ObjectType({ description: 'Invitation Link Response' })
export class InvitationLinkResponse extends InvitationLink {
  @Field(() => String, { description: 'Invitation link URL' })
  declare inviteUrl: string;

  @Field(() => [GuestResponse], {
    description: 'List of guests for the invitation link',
  })
  declare guests: GuestResponse[];
}

@ObjectType()
export class PaginatedInvitationLinkResponse extends PaginatedResponse(
  InvitationLinkResponse,
) {}
