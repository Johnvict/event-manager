import { registerEnumType } from '@nestjs/graphql';

export enum UserTypeEnum {
  USER = 'USER', // LEVEL 0
  OPERATOR = 'OPERATOR', // LEVEL 1
  ADMIN = 'ADMIN', // LEVEL 2
  SUPER_ADMIN = 'SUPER_ADMIN', // LEVEL 3
  CHIEF_ADMIN = 'CHIEF_ADMIN', // LEVEL 4
}

registerEnumType(UserTypeEnum, {
  name: 'UserTypeEnum',
  description: 'Specify User type',
  valuesMap: {
    USER: {
      description: 'Simple user',
    },
    OPERATOR: {
      description: 'Operator - Technical field operator/support',
    },
    ADMIN: {
      description: 'Admin - Administrator of the system with limited access',
    },
    SUPER_ADMIN: {
      description:
        'Super Admin - Super Administrator of the entire system with full access',
    },
    CHIEF_ADMIN: {
      description:
        'Chief Admin - Chief Administrator of the entire system with sovereign access',
    },
  },
});
