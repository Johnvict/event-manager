import { Field, InputType, Int, PickType } from '@nestjs/graphql';
import { InvitationLink } from '../schemas/invitation-link.schema';

@InputType({ description: 'Create invitation link input' })
export class CreateInvitationLinkInput extends PickType(InvitationLink, [
  'guestSize',
  'guestPerEntry',
  'type',
] as const) {
  @Field(() => Int, {
    description: 'Number of unique links to create',
    defaultValue: 1,
  })
  linkCount: number;
}
