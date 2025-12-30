import { Field, ObjectType } from '@nestjs/graphql';
import { UserResponse } from './user.response';

@ObjectType()
export class TokenResponse {
  @Field(() => String!, { description: 'Token' })
  token: string;

  @Field(() => Date!, { description: 'Token expiration time' })
  expiresAt: Date;
}

@ObjectType()
export class LoginResponse {
  @Field(() => UserResponse, { description: 'User basic data' })
  user: UserResponse;

  @Field(() => TokenResponse!, { description: 'Access token' })
  accessToken: TokenResponse;

  @Field(() => TokenResponse!, { description: 'Refresh Token' })
  refreshToken: TokenResponse;
}
