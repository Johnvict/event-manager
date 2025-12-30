import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { AbstractRepository } from 'src/common/database/abstract.repository';
import { InvitationFilterInput } from '../dto/invitation-filter.input';
import { InvitationLink } from '../schemas/invitation-link.schema';

@Injectable()
export class InvitationLinkRepository extends AbstractRepository<InvitationLink> {
  protected readonly logger = new Logger(InvitationLinkRepository.name);
  constructor(
    @InjectModel(InvitationLink.name)
    readonly invitationLinkModel: Model<InvitationLink>,
  ) {
    super(invitationLinkModel);
  }

  setFilter(filter: InvitationFilterInput): FilterQuery<InvitationLink> {
    if (!filter) {
      return {};
    }
    const searchFilter: FilterQuery<InvitationLink> = {};
    if (filter.status) {
      searchFilter.status = filter.status;
    }
    if (filter.code) {
      searchFilter.code = { $regex: filter.code, $options: 'i' };
    }
    if (filter.type) {
      searchFilter.type = filter.type;
    }
    if (filter.guestSize) {
      searchFilter.guestSize = { $gte: filter.guestSize };
    }
    if (filter.guestPerEntry) {
      searchFilter.guestPerEntry = { $gte: filter.guestPerEntry };
    }
    if (filter.guestsRegistered) {
      searchFilter.guestsRegistered = { $gte: filter.guestsRegistered };
    }
    if (filter.createdSince) {
      searchFilter.createdAt = { $gte: new Date(filter.createdSince) };
    }
    if (filter.createdUntil) {
      searchFilter.createdAt = { $lte: new Date(filter.createdUntil) };
    }
    if (filter.createdUntil && filter.createdSince) {
      searchFilter.createdAt = {
        $gte: new Date(filter.createdSince),
        $lte: new Date(filter.createdUntil),
      };
    }

    if (filter.updatedSince) {
      searchFilter.updatedAt = { $gte: new Date(filter.updatedSince) };
    }
    if (filter.updatedUntil) {
      searchFilter.updatedAt = { $lte: new Date(filter.updatedUntil) };
    }
    if (filter.updatedUntil && filter.updatedSince) {
      searchFilter.updatedAt = {
        $gte: new Date(filter.updatedSince),
        $lte: new Date(filter.updatedUntil),
      };
    }

    return searchFilter;
  }
}
