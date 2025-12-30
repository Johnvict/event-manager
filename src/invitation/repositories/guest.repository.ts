import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractRepository } from 'src/common/database/abstract.repository';
import { Guest } from '../schemas/guest.schema';

@Injectable()
export class GuestRepository extends AbstractRepository<Guest> {
  protected readonly logger = new Logger(GuestRepository.name);
  constructor(
    @InjectModel(Guest.name)
    readonly guestModel: Model<Guest>,
  ) {
    super(guestModel);
  }
}
