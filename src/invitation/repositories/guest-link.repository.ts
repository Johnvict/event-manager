import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractRepository } from 'src/common/database/abstract.repository';
import { GuestLink } from '../schemas/guest-link.schema';

@Injectable()
export class GuestLinkRepository extends AbstractRepository<GuestLink> {
  protected readonly logger = new Logger(GuestLinkRepository.name);
  constructor(
    @InjectModel(GuestLink.name)
    readonly guestLinkModel: Model<GuestLink>,
  ) {
    super(guestLinkModel);
  }
}
