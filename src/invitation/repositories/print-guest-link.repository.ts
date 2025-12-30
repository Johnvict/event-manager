import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractRepository } from 'src/common/database/abstract.repository';
import { PrintGuestLink } from '../schemas/print-guest-link.schema';

@Injectable()
export class PrintGuestLinkRepository extends AbstractRepository<PrintGuestLink> {
  protected readonly logger = new Logger(PrintGuestLinkRepository.name);
  constructor(
    @InjectModel(PrintGuestLink.name)
    readonly printGuestLinkModel: Model<PrintGuestLink>,
  ) {
    super(printGuestLinkModel);
  }
}
