import { Injectable } from '@nestjs/common';
import { FilterQuery, Types } from 'mongoose';
import { PaginateInput } from 'src/common/entities/pagination.input';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { ErrorCode } from 'src/common/errors/error-codes';
import { KnownError } from 'src/common/errors/known-error';
import { ImageOverlayService } from 'src/common/services/image-overlay.service';
import { AttachGuestInput } from '../dto/attach-guest.input';
import { CreateGuestInput, GuestInput } from '../dto/create-guest.input';
import { DeleteGuestInput } from '../dto/delete-guest.input';
import { FetchGuestInput } from '../dto/fetch-guest.input';
import { UpdateGuestInput } from '../dto/update-guest.input';
import { PaginatedGuestResponse } from '../entities/guest.response';
import { GuestRepository } from '../repositories/guest.repository';
import { Guest } from '../schemas/guest.schema';
import { GuestLinkService } from './guest-link.service';
import { InvitationLinkService } from './invitation-link.service';

@Injectable()
export class GuestService {
  constructor(
    private readonly guestRepository: GuestRepository,
    private readonly guestLinkService: GuestLinkService,
    private readonly invitationLinkService: InvitationLinkService,
    private readonly imageService: ImageOverlayService,
  ) {}

  async create(
    input: CreateGuestInput,
  ): Promise<{ newGuests: Guest[]; existingGuests: Guest[] }> {
    let guestList: GuestInput[] = [];

    const existingGuests = await this.guestRepository.find({
      invitationLinkId: input.invitationLinkId,
      firstName: {
        $in: input.guests.map(
          ({ firstName }) => firstName ?? 'No Name Provided',
        ),
      },
      lastName: {
        $in: input.guests.map(({ lastName }) => lastName ?? 'No Name Provided'),
      },
    });

    if (existingGuests.length) {
      for (const guest of input.guests) {
        if (
          !existingGuests.find(
            ({ firstName, lastName }) =>
              guest.firstName === firstName && guest.lastName === lastName,
          )
        ) {
          guestList.push(guest);
        }
      }
    } else {
      guestList = input.guests;
    }

    const newGuests: Guest[] = [];

    for (const guest of guestList) {
      newGuests.push({
        ...guest,
        _id: new Types.ObjectId(),
        invitationLinkId: input.invitationLinkId,
        first3Letters: guest.lastName.substring(0, 3).toUpperCase(),
      });
    }

    await this.guestRepository.insertMany(newGuests);
    await this.guestLinkService.create(newGuests);

    return { existingGuests, newGuests };
  }

  async createSingle({ code, guest }: AttachGuestInput): Promise<Guest> {
    const existingGuest = await this.guestRepository.findOne(
      {
        firstName: guest.firstName,
        lastName: guest.lastName,
      },
      ['link'],
    );

    if (existingGuest && existingGuest?.link?.code === code) {
      return existingGuest;
    }

    return this.guestRepository.create({
      ...guest,
      first3Letters: guest.lastName.substring(0, 3).toUpperCase(),
    });
  }

  fetch(paginateInput: PaginateInput): Promise<PaginatedGuestResponse> {
    return this.guestRepository.paginate(
      paginateInput,
      {},
      { sortField: 'createdAt', sortOrder: this.guestRepository.DESC },
      ['link'],
    );
  }

  getOne(
    paginateInput: PaginateInput,
    email: string,
  ): Promise<PaginatedGuestResponse> {
    return this.guestRepository.paginate(
      paginateInput,
      { email },
      { sortField: 'createdAt', sortOrder: this.guestRepository.DESC },
      ['link'],
    );
  }

  // async findForGuest({ code, first3Letters }: FetchGuestInput): Promise<Guest> {
  async findForGuest({ code }: FetchGuestInput): Promise<Guest> {
    const link = await this.guestLinkService.get({ code });
    await KnownError.ifNotFound(link);

    const guest = await this.guestRepository.findOne(
      {
        _id: link.guestId,
        // first3Letters: first3Letters,
      },
      ['link'],
    );

    if (link && !guest && link.type === LinkTypeEnum.PRINT) {
      throw new KnownError(ErrorCode.NEEDS_ATTACHMENT);
    }
    await KnownError.ifNotFound(guest);
    return guest;
  }

  async findMany(ids: Types.ObjectId[], populate = true): Promise<Guest[]> {
    return await this.guestRepository.find(
      { _id: { $in: ids } },
      populate && ['link'],
    );
  }

  async findAll(): Promise<Guest[]> {
    return await this.guestRepository.find({}, ['link']);
  }

  async findManyByInvitationLinkId(
    ids: Types.ObjectId[],
    populate = true,
  ): Promise<Guest[]> {
    return await this.guestRepository.find(
      { invitationLinkId: { $in: ids } },
      populate && ['link'],
    );
  }

  async update({ _id, ...input }: UpdateGuestInput) {
    const guest = await this.guestRepository.findOne({ _id });
    await KnownError.ifNotFound(guest);

    return this.guestRepository.update(
      { _id },
      {
        first3Letters: guest.lastName.substring(0, 3).toUpperCase(),
        ...input,
      },
      false,
      ['link'],
    );
  }

  async updateMany(updateQuery: FilterQuery<Guest[]>) {
    this.guestRepository.updateMany(updateQuery);
  }

  async delete({ _id }: DeleteGuestInput) {
    const guest = await this.guestRepository.findOne({ _id }, [
      'link',
      'invitationLink',
    ]);
    await KnownError.ifNotFound(guest);

    await this.guestRepository.findOneAndDelete({ _id });
    await this.guestLinkService.delete(guest._id);
    if (guest.invitationLinkId) {
      this.invitationLinkService.unsetUse({ _id: guest.invitationLinkId });
    }
    if (guest?.link.invitationCardUrl) {
      this.imageService.delete(guest.link.invitationCardUrl);
    }

    return guest;
  }
}
