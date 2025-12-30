import { registerEnumType } from '@nestjs/graphql';

export enum FileTypeEnum {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
}

registerEnumType(FileTypeEnum, {
  name: 'FileTypeEnum',
  description: 'File Type',
  valuesMap: {
    [FileTypeEnum.PUBLIC]: {
      description: 'Public link for multiple guest usage',
    },
    [FileTypeEnum.PRIVATE]: {
      description: 'Private link for single guest',
    },
  },
});
