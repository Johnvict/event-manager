import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { CommonModule } from 'src/common/common.module';
import { InvitationModule } from 'src/invitation/invitation.module';
import { FileResolver } from './file.resolver';
import { FileService } from './file.service';
import { FileRepository } from './repositories/file.repository';

@Module({
  imports: [CommonModule, AuthModule, InvitationModule],
  providers: [FileResolver, FileService, FileRepository],
})
export class FileModule {}
