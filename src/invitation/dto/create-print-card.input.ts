import { Field, InputType, Int } from '@nestjs/graphql';

@InputType({ description: 'Create invitation link input' })
export class CreatePrintCardInput {
  @Field(() => Int, {
    description: 'Number of unique cards to create',
    defaultValue: 1,
  })
  count: number;
}
