import { Field, InputType } from '@nestjs/graphql';

@InputType({ description: 'Simple input Argument with Code' })
export class SimpleInput {
  @Field(() => String, { description: 'Unique Identifier' })
  code: string;
}
