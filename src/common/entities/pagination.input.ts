import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Max, Min } from 'class-validator';

@ArgsType()
export class PaginateInput {
  @Min(1, { message: 'Limit cannot be less than 1' })
  @Max(50, { message: 'Limit cannot be more than 50' })
  @Field(() => Int, {
    description: 'Total number of items per load',
    defaultValue: 25,
  })
  limit = 25;

  @Min(1)
  @Field(() => Int, { description: 'Desired page number', defaultValue: 1 })
  page = 1;

  @Field(() => String, { description: 'Search query', defaultValue: '' })
  search: string;
}
