import { Field, ID, InputType, Int, PartialType } from '@nestjs/graphql';
import { Types } from 'mongoose';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { InvitationLink } from 'src/invitation/schemas/invitation-link.schema';

@InputType({ description: 'Update invitation link input' })
export class UpdateInvitationLinkInput extends PartialType(InvitationLink) {
  @Field(() => Int, {
    description: 'Total number of guests allowed for link',
    nullable: true,
    defaultValue: undefined,
  })
  guestSize?: number;

  @Field(() => Int, {
    description: 'Total number of guests allowed for each entry',
    nullable: true,
    defaultValue: undefined,
  })
  guestPerEntry: number;

  @Field(() => LinkTypeEnum!, {
    description: 'Link type',
    nullable: true,
    defaultValue: undefined,
  })
  type?: LinkTypeEnum;

  @Field(() => ID, { description: 'Invitation link ID' })
  declare _id: Types.ObjectId;
}
