import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Type,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Request } from 'express';
import { User } from 'src/auth/user.schema';
import { ErrorCode, ErrorMessages } from '../common/errors/error-codes';
import { KnownError } from '../common/errors/known-error';

export enum Roles {
  USER = 'USER',
  OPERATOR = 'OPERATOR',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  CHIEF_ADMIN = 'CHIEF_ADMIN',
}
const ROLE_HIERARCHY: Roles[] = [
  Roles.USER,
  Roles.OPERATOR,
  Roles.ADMIN,
  Roles.SUPER_ADMIN,
  Roles.CHIEF_ADMIN,
];

export function Role(...requiredRoles: Roles[]): Type<CanActivate> {
  @Injectable()
  class RolesGuardMixin implements CanActivate {
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const ctx = GqlExecutionContext.create(context);
      const { req: request } = ctx.getContext<{
        req: { request: Request; user?: User };
      }>();

      // Get all roles for the user's type (inclusive of lower roles)
      const userType = request?.user?.type as unknown as Roles;
      const idx = ROLE_HIERARCHY.indexOf(userType);
      const userRoles = idx === -1 ? [] : ROLE_HIERARCHY.slice(0, idx + 1);

      const hasRequiredRole = requiredRoles.some((role) =>
        userRoles.includes(role),
      );
      if (!hasRequiredRole) {
        throw new KnownError(
          ErrorCode.NOT_ALLOWED,
          `${ErrorMessages.NOT_ALLOWED}: ${request.user._id}`,
        );
      }

      return true;
    }
  }

  return RolesGuardMixin;
}
