import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractRepository } from 'src/common/database/abstract.repository';
import { File } from '../schemas/file.schema';

@Injectable()
export class FileRepository extends AbstractRepository<File> {
  protected readonly logger = new Logger(FileRepository.name);
  constructor(
    @InjectModel(File.name)
    readonly fileModel: Model<File>,
  ) {
    super(fileModel);
  }
}
