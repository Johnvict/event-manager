import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { DataLoaderFactory } from './dataloader/dataloader.factory';
import { EventEmitter } from './event-emitter.service';
import { AwsS3Service } from './services/aws-s3.service';
import { CachingService } from './services/caching.service';
import { EmailService } from './services/email.service';
import { ImageOverlayService } from './services/image-overlay.service';
import { QrCodeService } from './services/qr-code.service';

@Module({
  imports: [DatabaseModule, DatabaseModule.forFeature(), HttpModule],
  controllers: [],
  providers: [
    DataLoaderFactory,
    EventEmitter,
    CachingService,
    ImageOverlayService,
    QrCodeService,
    AwsS3Service,
    EmailService,
  ],
  exports: [
    DataLoaderFactory,
    EventEmitter,
    DatabaseModule,
    DatabaseModule.forFeature(),
    CachingService,
    ImageOverlayService,
    QrCodeService,
    AwsS3Service,
    EmailService,
  ],
})
export class CommonModule {}
