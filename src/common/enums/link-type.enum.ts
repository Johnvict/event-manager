import { registerEnumType } from '@nestjs/graphql';

export enum LinkTypeEnum {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  GUEST = 'GUEST',
  PRINT = 'PRINT',
}

registerEnumType(LinkTypeEnum, {
  name: 'LinkTypeEnum',
  description: 'Link Type',
  valuesMap: {
    [LinkTypeEnum.PUBLIC]: {
      description: 'Public link for multiple guest usage',
    },
    [LinkTypeEnum.PRIVATE]: {
      description: 'Private link for single guest',
    },
    [LinkTypeEnum.GUEST]: {
      description: 'Guest link for invitation purpose only',
    },
    [LinkTypeEnum.PRINT]: {
      description: 'Guest code for printed copy only',
    },
  },
});
