import { registerEnumType } from '@nestjs/graphql';

export enum LinkStatusEnum {
  UNUSED = 'UNUSED',
  IN_PROGRESS = 'IN_PROGRESS',
  USED = 'USED',
  INACTIVE = 'INACTIVE',
  PRINTED = 'PRINTED',
  SHARED = 'SHARED',
}

registerEnumType(LinkStatusEnum, {
  name: 'LinkStatusEnum',
  description: 'Link Status',
  valuesMap: {
    [LinkStatusEnum.UNUSED]: {
      description: 'Link is not being used',
    },
    [LinkStatusEnum.IN_PROGRESS]: {
      description: 'Link is currently in use',
    },
    [LinkStatusEnum.USED]: {
      description: 'Link has been used',
    },
    [LinkStatusEnum.INACTIVE]: {
      description: 'Link is inactive',
    },
    [LinkStatusEnum.PRINTED]: {
      description: 'Link has been generated on a printed invitation card',
    },
    [LinkStatusEnum.SHARED]: {
      description: 'Link has been shared',
    },
  },
});
