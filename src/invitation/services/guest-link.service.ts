import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { Helpers } from 'src/common/utils/Helpers.util';
import { GuestLinkRepository } from '../repositories/guest-link.repository';
import { Guest } from '../schemas/guest.schema';
import { GuestLink } from '../schemas/guest-link.schema';

@Injectable()
export class GuestLinkService {
  constructor(private readonly guestLinkRepository: GuestLinkRepository) {}

  async create(guests: Guest[]) {
    const guestLinks: GuestLink[] = [];
    for (const guest of guests) {
      const link = {
        _id: new Types.ObjectId(),
        guestId: guest._id,
        code: Helpers.generate(),
        type: LinkTypeEnum.GUEST,
        status: LinkStatusEnum.USED,
      };
      guestLinks.push(link);
      guest.link = link;
    }

    await this.guestLinkRepository.insertMany(guestLinks);
    return guests;
  }

  async createPrinted(count: number) {
    const dataToStore: GuestLink[] = [];
    for (let i = 0; i < count; i++) {
      dataToStore.push({
        _id: new Types.ObjectId(),
        code: Helpers.generate(),
        status: LinkStatusEnum.UNUSED,
        type: LinkTypeEnum.PRINT,
      });
    }
    await this.guestLinkRepository.insertMany(dataToStore);
    return dataToStore;
  }

  get(input: Partial<GuestLink>, withGuest = true): Promise<GuestLink | null> {
    return this.guestLinkRepository.findOne(
      input,
      withGuest && ['guest', 'guest.link'],
    );
  }

  findForIvs(invitationLinkIds: Types.ObjectId[]): Promise<GuestLink[]> {
    return this.guestLinkRepository.find({
      invitationLinkId: { $in: invitationLinkIds },
    });
  }

  delete(input: Partial<GuestLink>) {
    return this.guestLinkRepository.findOneAndDelete(input);
  }

  update(input: { _id: Types.ObjectId } & Partial<GuestLink>) {
    return this.guestLinkRepository.update({ _id: input._id }, input);
  }

  updateMany(input: Record<string, unknown>[]) {
    return this.guestLinkRepository.updateMany(input);
  }
}
