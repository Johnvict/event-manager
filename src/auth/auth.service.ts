import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import ms from 'ms';
import { EventEmitter } from 'src/common/event-emitter.service';
import { CachingService } from 'src/common/services/caching.service';
import { CryptoUtils, HashType } from 'src/common/utils/CryptoUtils';
import { CacheTTL } from '../common/enums/constants.enum';
import { EventTopicEnum } from '../common/enums/event-topics.enum';
import { ErrorCode } from '../common/errors/error-codes';
import { KnownError } from '../common/errors/known-error';
import { TokenPayload } from '../common/interfaces/global.type';
import { CONFIG } from '../main';
import { CreateUserInput } from './dto/create-user.input';
import { LoginInput } from './dto/login.input';
import { UpdateUserInput } from './dto/update-user.input';
import { LoginResponse } from './entities/auth.response';
import { UserRepository } from './user.repository';
import { User } from './user.schema';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    readonly _emitter: EventEmitter,
    private readonly userRepository: UserRepository,
    private readonly caching: CachingService,
  ) {}

  async create(input: CreateUserInput) {
    const { phone, email } = input;
    const user = await this.userRepository.findOne({
      $or: [{ phone }, { email }],
    });

    await KnownError.ifFound(user, 'User already exists', ErrorCode.DUPLICATE);
    return this.userRepository.create(input);
  }

  async login(input: LoginInput) {
    const { phone, password } = input;
    const user = await this.userRepository.findOne({ phone });

    await KnownError.ifNotFound(user, ErrorCode.INVALID_CREDENTIALS);

    if (
      !(await CryptoUtils.isValid(password, user.password, HashType.BCRYPT))
    ) {
      throw new KnownError(ErrorCode.INVALID_CREDENTIALS);
    }

    return this.userWithToken(user);
  }

  async userWithToken(user: User): Promise<LoginResponse> {
    const tokenPayload: TokenPayload = {
      _id: user._id,
      phone: user.phone,
      type: user.type,
    };

    const accessToken = await this.jwtService.signAsync(tokenPayload, {
      secret: CONFIG.JWT.ACCESS.SECRET,
      expiresIn: CONFIG.JWT.ACCESS.EXPIRES_IN,
    });
    const refreshToken = await await this.jwtService.signAsync(tokenPayload, {
      secret: CONFIG.JWT.REFRESH.SECRET,
      expiresIn: CONFIG.JWT.REFRESH.EXPIRES_IN,
    });

    this.update({
      _id: user._id,
      accessToken,
      refreshToken,
    });

    return {
      user,
      accessToken: {
        token: accessToken,
        expiresAt: new Date(Date.now() + ms(CONFIG.JWT.ACCESS.EXPIRES_IN)),
      },
      refreshToken: {
        token: refreshToken,
        expiresAt: new Date(Date.now() + ms(CONFIG.JWT.REFRESH.EXPIRES_IN)),
      },
    };
  }

  async verifyToken(token: string): Promise<TokenPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(token, {
        secret: CONFIG.JWT.ACCESS.SECRET,
      });
      return payload;
    } catch (_error) {
      throw new KnownError(ErrorCode.UNAUTHORIZED);
    }
  }

  async verifyRefreshToken(refreshToken: string): Promise<TokenPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(
        refreshToken,
        {
          secret: CONFIG.JWT.REFRESH.SECRET,
        },
      );
      return payload;
    } catch (_error) {
      throw new KnownError(ErrorCode.UNAUTHORIZED, 'Invalid refresh token');
    }
  }

  async get(input: Partial<User>): Promise<User | null> {
    return this.userRepository.findOne(input);
  }

  @OnEvent(EventTopicEnum.UPDATE_USER)
  async update({ _id, ...input }: UpdateUserInput): Promise<User | null> {
    const user = await this.userRepository.update({ _id }, input);
    if (!user) return null;

    this.caching.set(`user-${user._id}`, user, CacheTTL.ONE_DAY);
    // this.caching.set(`user:${user._id.toString()}`, user, CacheTTL.ONE_WEEK);
  }

  async refreshToken(user: User) {
    return this.userWithToken(user);
  }
}
