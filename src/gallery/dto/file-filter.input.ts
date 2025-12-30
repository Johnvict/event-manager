import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional } from 'class-validator';
import { GlobalFilterInput } from 'src/common/entities/global-filter.input';
import { FileTypeEnum } from 'src/common/enums/file-type.enum';

@InputType({
  description: 'Input type for filtering user support tickets',
})
export class FileFilterInput extends GlobalFilterInput {
  @Field(() => FileTypeEnum!, {
    description: 'File type - General or Personal by tag',
    nullable: true,
    defaultValue: undefined,
  })
  @IsOptional()
  @IsEnum(FileTypeEnum)
  type?: FileTypeEnum;
}
