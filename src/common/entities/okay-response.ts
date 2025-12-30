import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: 'Response for OK requests' })
export class OkayResponse {
  @Field(() => String, { description: 'Confirmation message' })
  message: string;

  @Field(() => String, {
    description: 'Status of the request',
    defaultValue: 'OK',
  })
  status: string;
}
