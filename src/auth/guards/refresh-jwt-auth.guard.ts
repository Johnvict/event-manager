import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { CryptoUtils, HashType } from 'src/common/utils/CryptoUtils';
import { CONFIG } from 'src/main';
import { AuthRequest } from '../../common/interfaces/global.type';
import { AuthService } from '../auth.service';

@Injectable()
export class RefreshJwtAuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private jwtService: JwtService,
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
        secret: CONFIG.JWT.REFRESH.SECRET,
      });

      const user = await this.authService.get({ _id: payload._id });

      if (
        !user ||
        !user.refreshToken ||
        !(await CryptoUtils.isValid(token, user.refreshToken, HashType.ARGON))
      )
        throw new UnauthorizedException();

      request.user = user;
    } catch (_err) {
      throw new UnauthorizedException();
    }

    return true;
  }

  private extractTokenFromHeader(request: AuthRequest): string | undefined {
    const [type, token] = request.headers['x-refresh-token']?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
