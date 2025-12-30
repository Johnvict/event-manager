import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { UpdateInvitationLinkInput } from 'src/auth/dto/update-invitation-link.input';
import { OkayResponse } from 'src/common/entities/okay-response';
import { PaginateInput } from 'src/common/entities/pagination.input';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { ErrorCode } from 'src/common/errors/error-codes';
import { KnownError } from 'src/common/errors/known-error';
import { v4 as UUID_V4 } from 'uuid';
import { CreateInvitationLinkInput } from '../dto/create-invitation-link.input';
import { InvitationFilterInput } from '../dto/invitation-filter.input';
import { InvitationLinkRepository } from '../repositories/invitation-link.repository';
import { InvitationLink } from '../schemas/invitation-link.schema';

@Injectable()
export class InvitationLinkService {
  constructor(
    private readonly invitationLinkRepository: InvitationLinkRepository,
  ) {}

  async create(input: CreateInvitationLinkInput): Promise<OkayResponse> {
    const dataToStore: InvitationLink[] = [];
    for (let i = 0; i < input.linkCount; i++) {
      dataToStore.push({
        _id: new Types.ObjectId(),
        code: UUID_V4().toUpperCase(),
        status: LinkStatusEnum.UNUSED,
        type: input.type,
        guestPerEntry: input.guestPerEntry,
        guestSize: input.guestSize,
      });
    }
    await this.invitationLinkRepository.insertMany(dataToStore);
    return {
      message: `${input.linkCount} invite link(s) created successfully`,
      status: 'OK',
    };
  }

  async get(input: Partial<InvitationLink>): Promise<InvitationLink> {
    const invitationLink = await this.invitationLinkRepository.findOne(input, [
      'guests',
    ]);
    await KnownError.ifNotFound(
      invitationLink,
      ErrorCode.NOT_FOUND,
      'Invitation link not found',
    );
    return invitationLink;
  }

  async verify(
    input: Partial<InvitationLink>,
    guestSize = 1,
  ): Promise<InvitationLink> {
    const invitationLink = await this.invitationLinkRepository.findOne(input);

    await KnownError.ifNotFound(
      invitationLink,
      ErrorCode.NOT_FOUND,
      'Invite link not found',
    );

    if (
      [LinkStatusEnum.INACTIVE, LinkStatusEnum.USED].includes(
        invitationLink.status,
      )
    ) {
      throw new KnownError(ErrorCode.FAILED, 'This invite link cannot be used');
    }

    if (
      invitationLink.guestsRegistered + guestSize >
      invitationLink.guestSize
    ) {
      const remainingGuests =
        invitationLink.guestSize - invitationLink.guestsRegistered;
      throw new KnownError(
        ErrorCode.FAILED,
        `Invite link can only take ${remainingGuests} more guest(s)`,
      );
    }

    if (guestSize > invitationLink.guestPerEntry) {
      throw new KnownError(
        ErrorCode.FAILED,
        `You can only register ${invitationLink.guestPerEntry} guest(s) per entry`,
      );
    }

    return invitationLink;
  }

  async find(input: Partial<InvitationLink>): Promise<InvitationLink[]> {
    return await this.invitationLinkRepository.find(input);
  }

  async paginate(
    paginateInput: PaginateInput,
    filter?: InvitationFilterInput,
  ): Promise<InvitationLink[]> {
    const filterQuery = this.invitationLinkRepository.setFilter(filter);
    return await this.invitationLinkRepository.paginate(
      paginateInput,
      filterQuery,
      { sortField: 'createdAt', sortOrder: this.invitationLinkRepository.DESC },
      ['guests', 'guests.link'],
    );
  }

  async update({
    _id,
    ...input
  }: UpdateInvitationLinkInput): Promise<InvitationLink> {
    const invitationLink = await this.invitationLinkRepository.findOne({ _id });

    await KnownError.ifNotFound(
      invitationLink,
      ErrorCode.NOT_FOUND,
      'Invite Link not found.',
    );
    return this.invitationLinkRepository.update({ _id }, input, false, [
      'guests',
    ]);
  }

  async setUse(
    input: Partial<InvitationLink>,
    count = 1,
  ): Promise<InvitationLink> {
    return this.invitationLinkRepository.updateWithConclusion(
      input,
      'guestsRegistered',
      'guestSize',
      count,
      '$add',
    );
  }

  async unsetUse(
    input: Partial<InvitationLink>,
    count = 1,
  ): Promise<InvitationLink> {
    return this.invitationLinkRepository.updateWithConclusion(
      input,
      'guestsRegistered',
      'guestSize',
      count,
      '$subtract',
    );
  }
}
