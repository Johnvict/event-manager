import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { Helpers } from 'src/common/utils/Helpers.util';
import { PrintGuestLinkRepository } from '../repositories/print-guest-link.repository';
import { PrintGuestLink } from '../schemas/print-guest-link.schema';

@Injectable()
export class PrintGuestLinkService {
  constructor(
    private readonly printGuestLinkRepository: PrintGuestLinkRepository,
  ) {}

  async create(count: number) {
    const dataToStore: PrintGuestLink[] = [];
    for (let i = 0; i < count; i++) {
      dataToStore.push({
        _id: new Types.ObjectId(),
        code: Helpers.generate(),
        status: LinkStatusEnum.UNUSED,
        type: LinkTypeEnum.PRINT,
      });
    }
    await this.printGuestLinkRepository.insertMany(dataToStore);
    return dataToStore;
  }

  async get(code: string) {
    return this.printGuestLinkRepository.findOne({ code }, ['guest']);
  }
}
