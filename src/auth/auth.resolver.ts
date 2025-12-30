import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthService } from './auth.service';
import { CreateUserInput } from './dto/create-user.input';
import { LoginInput } from './dto/login.input';
import { LoginResponse } from './entities/auth.response';
import { UserResponse } from './entities/user.response';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RefreshJwtAuthGuard } from './guards/refresh-jwt-auth.guard';
import { Role, Roles } from './roles.guard';
import { User } from './user.schema';

@Resolver(UserResponse)
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => LoginResponse, {
    name: 'login',
    description: 'Login a returning user.',
  })
  async login(@Args('input') input: LoginInput): Promise<LoginResponse> {
    return this.authService.login(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.CHIEF_ADMIN, Roles.SUPER_ADMIN))
  @Mutation(() => UserResponse, {
    name: 'createAdmin',
    description: 'Create an Admin user',
  })
  async create(@Args('input') input: CreateUserInput): Promise<UserResponse> {
    return this.authService.create(input);
  }

  @UseGuards(JwtAuthGuard)
  @Query(() => UserResponse, {
    name: 'me',
    description: 'Get user information',
  })
  async getCurrentUser(@CurrentUser() user: User) {
    return user;
  }

  @UseGuards(RefreshJwtAuthGuard)
  @Mutation(() => LoginResponse, {
    name: 'refreshToken',
    description: 'Refresh user access and refresh tokens.',
  })
  async refreshToken(@CurrentUser() user: User): Promise<LoginResponse> {
    return this.authService.refreshToken(user);
  }
}
