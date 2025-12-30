import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsDate, IsOptional } from 'class-validator';

@InputType({
  description: 'Input type for filtering items',
})
export class GlobalFilterInput {
  @Field(() => Date, {
    description: 'Start date for filtering user support',
    nullable: true,
    defaultValue: undefined,
  })
  @IsDate({ message: '[createdSince]: must be a valid date' })
  @IsOptional()
  @Type(() => Date)
  createdSince?: Date;

  @Field(() => Date, {
    description: 'End date for filtering items',
    nullable: true,
    defaultValue: undefined,
  })
  @IsDate({ message: '[createdUntil]: must be a valid date' })
  @IsOptional()
  @Type(() => Date)
  createdUntil?: Date;

  @Field(() => Date, {
    description: 'Start date for filtering items by last update',
    nullable: true,
    defaultValue: undefined,
  })
  @IsDate({ message: '[updatedSince]: must be a valid date' })
  @IsOptional()
  @Type(() => Date)
  updatedSince?: Date;

  @Field(() => Date, {
    description: 'End date for filtering items by last update',
    nullable: true,
    defaultValue: undefined,
  })
  @IsDate({ message: '[updatedUntil]: must be a valid date' })
  @IsOptional()
  @Type(() => Date)
  updatedUntil?: Date;
}
