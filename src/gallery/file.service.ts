import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { PaginateInput } from 'src/common/entities/pagination.input';
import { KnownError } from 'src/common/errors/known-error';
import { AwsS3Service } from 'src/common/services/aws-s3.service';
import { FetchGalleryInput } from 'src/invitation/dto/fetch-gallery.input';
import { GuestLinkService } from 'src/invitation/services/guest-link.service';
import { RemoveFileTagInput } from './dto/remove-file-tag.input';
import { TagFileInput } from './dto/tag-file.input';
import { UploadConfirmInput } from './dto/upload-confirm.input';
import { UploadRequestInput } from './dto/upload-request.input';
import { FileRepository } from './repositories/file.repository';
import { File } from './schemas/file.schema';

@Injectable()
export class FileService {
  constructor(
    private readonly fileRepository: FileRepository,
    private readonly awsS3Service: AwsS3Service,
    private readonly guestLinkService: GuestLinkService,
  ) {}

  async files(
    paginateInput: PaginateInput,
    // { code, first3Letters }: FetchGalleryInput,
    { code }: FetchGalleryInput,
    isAdmin = false,
  ) {
    if (isAdmin) {
      return await this.fileRepository.paginate(
        paginateInput,
        {},
        {
          sortOrder: this.fileRepository.DESC,
          sortField: 'createdAt',
        },
        ['tags'],
      );
    }

    if (!code) {
      // if (!code || !first3Letters) {
      return await this.fileRepository.paginate(
        paginateInput,
        { isGeneral: true },
        {
          sortOrder: this.fileRepository.DESC,
          sortField: 'createdAt',
        },
        ['tags'],
      );
    }

    const guestInviteLink = await this.guestLinkService.get({
      code,
    });

    const query: Record<string, unknown>[] = [{ isGeneral: true }];
    if (guestInviteLink) {
      query.push({ tagIds: guestInviteLink.guestId });
    }

    // if (guestInviteLink?.guest?.first3Letters === first3Letters) {
    return this.fileRepository.paginate(
      paginateInput,
      {
        $or: query,
      },
      {
        sortOrder: this.fileRepository.DESC,
        sortField: 'createdAt',
      },
      ['tags'],
    );
    // }

    // return this.fileRepository.paginate(
    //   paginateInput,
    //   {
    //     isGeneral: true,
    //   },
    //   {
    //     sortOrder: this.fileRepository.DESC,
    //     sortField: 'createdAt',
    //   },
    //   ['tags'],
    // );
  }

  async uploadRequest({ count, isGeneral, tagIds }: UploadRequestInput) {
    const data: File[] = [];
    const ids: Types.ObjectId[] = [];
    for (let i = 0; i < count; i++) {
      const _id = new Types.ObjectId();
      ids.push(_id);
      data.push({
        _id,
        url: _id.toString(),
        isGeneral,
        isConfirmed: false,
        deletedAt: new Date(),
        tagIds,
        uploadUrl: await this.awsS3Service.generatePresignedUrl(
          `${_id.toString()}.jpg`,
          'gallery',
        ),
      });
    }

    await this.fileRepository.insertMany(data);
    return this.fileRepository.find({ _id: { $in: ids } }, ['tags']);
  }

  async confirmUpload({ ids }: UploadConfirmInput) {
    const updateItems = [];
    for (const _id of ids) {
      updateItems.push({
        updateOne: {
          filter: { _id },
          update: {
            $set: { isConfirmed: true, deletedAt: null },
            $unset: { uploadUrl: 1 },
          },
        },
      });
    }

    await this.fileRepository.updateMany(updateItems);
    return this.fileRepository.find({ _id: { $in: ids } }, ['tags']);
  }

  async addTags({ ids, tagIds, isGeneral }: TagFileInput) {
    const files = await this.fileRepository.find({ _id: { $in: ids } });

    const updateItems = [];
    for (const file of files) {
      updateItems.push({
        updateOne: {
          filter: { _id: file._id },
          update: {
            $set: {
              isGeneral: isGeneral,
              tagIds: Array.from(
                new Set(file.tagIds.map((id) => id.toString()).concat(tagIds)),
              ),
            },
          },
        },
      });
    }

    await this.fileRepository.updateMany(updateItems);
    return this.fileRepository.find({ _id: { $in: ids } }, ['tags']);
  }

  async removeTag({ _id, tagId, isGeneral }: RemoveFileTagInput) {
    const file = await this.fileRepository.findOne({ _id });

    await KnownError.ifNotFound(file);
    return this.fileRepository.update(
      { _id },
      {
        // ...(isGeneral !== undefined && { $set: { isGeneral } }),
        isGeneral: isGeneral !== undefined && isGeneral,
        tagIds: file.tagIds.filter((id) => id.toString() !== tagId.toString()),
      },
      false,
      ['tags'],
    );
  }
}
