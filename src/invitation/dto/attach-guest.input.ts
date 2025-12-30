import { Field, InputType } from '@nestjs/graphql';
import { GuestInput } from './create-guest.input';

@InputType({ description: 'Create guest input' })
export class AttachGuestInput {
  @Field(() => GuestInput!, { description: 'Guest data' })
  guest: GuestInput;

  @Field(() => String!, {
    description:
      'Invitation code extracted from invitation card. Could be from printed or e-copy',
  })
  code: string;
}
