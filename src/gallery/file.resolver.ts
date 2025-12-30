import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Role, Roles } from 'src/auth/roles.guard';
import { DataLoaderFactory } from 'src/common/dataloader/dataloader.factory';
import { PaginateInput } from 'src/common/entities/pagination.input';
import { FetchGalleryInput } from 'src/invitation/dto/fetch-gallery.input';
import { GuestService } from 'src/invitation/services/guest.service';
import { RemoveFileTagInput } from './dto/remove-file-tag.input';
import { TagFileInput } from './dto/tag-file.input';
import { UploadConfirmInput } from './dto/upload-confirm.input';
import { UploadRequestInput } from './dto/upload-request.input';
import {
  FileResponse,
  PaginatedGalleryResponse,
} from './entities/file.response';
import { FileService } from './file.service';

@Resolver(FileResponse)
export class FileResolver {
  constructor(
    private readonly fileService: FileService,
    readonly _dataLoaderFactory: DataLoaderFactory,
    _guestService: GuestService,
  ) {}

  @Query(() => PaginatedGalleryResponse, {
    name: 'galleryFiles',
    description: 'Get all gallery files',
  })
  galleryFiles(
    @Args() paginateInput: PaginateInput,
    @Args('input') input: FetchGalleryInput,
  ) {
    return this.fileService.files(paginateInput, input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.ADMIN))
  @Query(() => PaginatedGalleryResponse, {
    name: 'galleryFilesAdmin',
    description: 'Get all gallery files for admin',
  })
  galleryFilesAdmin(
    @Args() paginateInput: PaginateInput,
    @Args('input') input: FetchGalleryInput,
  ) {
    return this.fileService.files(paginateInput, input, true);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.CHIEF_ADMIN, Roles.SUPER_ADMIN))
  @Mutation(() => [FileResponse], {
    name: 'uploadRequest',
    description: 'Get Upload URLs to upload files',
  })
  uploadRequest(@Args('input') input: UploadRequestInput) {
    return this.fileService.uploadRequest(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.CHIEF_ADMIN, Roles.SUPER_ADMIN))
  @Mutation(() => [FileResponse], {
    name: 'confirmUpload',
    description: 'Confirm uploaded files',
  })
  confirmUpload(@Args('input') input: UploadConfirmInput) {
    return this.fileService.confirmUpload(input);
  }

  @Mutation(() => [FileResponse], {
    name: 'addTagsToFiles',
    description: 'Add tags to files',
  })
  addTags(@Args('input') input: TagFileInput) {
    return this.fileService.addTags(input);
  }

  @Mutation(() => FileResponse, {
    name: 'removeFileTag',
    description: 'Remove tag from files..',
  })
  removeTag(@Args('input') input: RemoveFileTagInput) {
    return this.fileService.removeTag(input);
  }
}
