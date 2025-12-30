import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, Matches } from 'class-validator';
import {
  VALIDATION_MESSAGE,
  VALIDATION_PATTERN,
} from '../../common/constants/constants';
@InputType({ description: 'Login input data' })
export class LoginInput {
  @Matches(VALIDATION_PATTERN.PHONE, { message: VALIDATION_MESSAGE.PHONE })
  @Field(() => String, { description: 'User phone number' })
  phone: string;

  @IsNotEmpty({ message: 'Password is required' })
  @Field(() => String!, { description: 'User password' })
  readonly password: string;
}
