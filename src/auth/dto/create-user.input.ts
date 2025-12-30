import { Field, InputType, PickType } from '@nestjs/graphql';
import { User } from '../user.schema';

@InputType()
export class CreateUserInput extends PickType(User, [
  'email',
  'firstName',
  'lastName',
  'phone',
  'type',
] as const) {
  @Field(() => String, { description: 'User Password' })
  password: string;
}
