import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { Types } from 'mongoose';
import { AuthService } from 'src/auth/auth.service';
import { User } from 'src/auth/user.schema';
import { CryptoUtils, HashType } from 'src/common/utils/CryptoUtils';
import { CONFIG } from 'src/main';
import { CacheTTL } from '../../common/enums/constants.enum';
import { AuthRequest } from '../../common/interfaces/global.type';
import { CachingService } from '../../common/services/caching.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  logger = new Logger(JwtAuthGuard.name);
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly cache: CachingService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    const { req: request } = ctx.getContext<{ req: AuthRequest }>();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: CONFIG.JWT.ACCESS.SECRET,
      });

      const cacheKey = `user-${payload._id}`;
      let user = await this.cache.get<User>(cacheKey);
      if (!user) {
        user = await this.authService.get({
          _id: new Types.ObjectId(payload._id),
        });
        await this.cache.set(cacheKey, user, CacheTTL.ONE_WEEK);
      } else {
        user._id = new Types.ObjectId(user._id);
      }

      if (
        !user ||
        !user.accessToken ||
        !(await CryptoUtils.isValid(token, user.accessToken, HashType.ARGON))
      )
        throw new UnauthorizedException();

      user.createdAt = new Date(user.createdAt);
      user.updatedAt = new Date(user.updatedAt);
      request.user = user;
    } catch (error) {
      this.logger.error(error.message, error.stack, JwtAuthGuard.name);
      throw new UnauthorizedException();
    }

    return true;
  }

  private extractTokenFromHeader(request: AuthRequest): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
