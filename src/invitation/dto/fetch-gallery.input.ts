import { Field, InputType } from '@nestjs/graphql';

@InputType({
  description:
    'Fetch guest input with guest code and first 3 letter of surname',
})
export class FetchGalleryInput {
  @Field(() => String, {
    description: 'Guest invitation card code',
    nullable: true,
  })
  code?: string;

  @Field(() => String, {
    description: 'Guest first 3 letter of surname',
    nullable: true,
  })
  first3Letters?: string;
}
