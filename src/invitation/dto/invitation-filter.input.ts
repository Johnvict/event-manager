import { Field, InputType, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { GlobalFilterInput } from 'src/common/entities/global-filter.input';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';

@InputType({
  description: 'Input type for filtering user support tickets',
})
export class InvitationFilterInput extends GlobalFilterInput {
  @Field(() => LinkStatusEnum, {
    description: 'Status of the link items',
    nullable: true,
    defaultValue: undefined,
  })
  @IsOptional()
  @IsEnum(LinkStatusEnum)
  status?: LinkStatusEnum;

  @Field(() => String!, {
    description: 'Unique code',
    nullable: true,
    defaultValue: undefined,
  })
  @IsOptional()
  @Type(() => String)
  code?: string;

  @Field(() => Int, {
    description: 'Total number of guests allowed for link',
    nullable: true,
    defaultValue: undefined,
  })
  @IsOptional()
  @Type(() => Number)
  guestSize?: number;

  @Field(() => LinkTypeEnum!, {
    description: 'Link type',
    nullable: true,
    defaultValue: undefined,
  })
  @IsOptional()
  @IsEnum(LinkTypeEnum)
  type?: LinkTypeEnum;

  @Field(() => Int!, {
    description: 'Total number of guests allowed for each entry',
    nullable: true,
    defaultValue: undefined,
  })
  guestPerEntry?: number;

  @Field(() => Int, {
    description: 'Total number of guests registered for link',
    nullable: true,
    defaultValue: undefined,
  })
  guestsRegistered?: number;
}
