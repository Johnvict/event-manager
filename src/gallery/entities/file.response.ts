import { Field, ObjectType } from '@nestjs/graphql';
import { PaginatedResponse } from 'src/common/entities/paginated.response';
import { GuestResponse } from 'src/invitation/entities/guest.response';
import { File } from '../schemas/file.schema';

@ObjectType({ description: 'Gallery file response object' })
export class FileResponse extends File {
  @Field(() => [GuestResponse!]!, {
    description: 'Tagged guests',
    defaultValue: [],
  })
  declare tags: GuestResponse[];
}

@ObjectType()
export class PaginatedGalleryResponse extends PaginatedResponse(FileResponse) {}
