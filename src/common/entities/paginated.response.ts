import { Field, Int, ObjectType } from '@nestjs/graphql';

export function PaginatedResponse<T>(classRef: new () => T) {
  @ObjectType({ isAbstract: true })
  abstract class PaginatedResponseType {
    @Field(() => [classRef], {
      description: `List of ${classRef.name}`,
      nullable: true,
    })
    items?: T[];

    @Field(() => Int, {
      description: `Total number of ${classRef.name} per load`,
    })
    limit: number;

    @Field(() => Int, { description: 'Current page number' })
    page: number;
  }

  return PaginatedResponseType;
}
