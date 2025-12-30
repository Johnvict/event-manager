import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { CommonModule } from 'src/common/common.module';
import { GuestLoader } from './guest.loader';
import { InvitationResolver } from './invitation.resolver';
import { GuestRepository } from './repositories/guest.repository';
import { GuestLinkRepository } from './repositories/guest-link.repository';
import { InvitationLinkRepository } from './repositories/invitation-link.repository';
import { PrintGuestLinkRepository } from './repositories/print-guest-link.repository';
import { GuestService } from './services/guest.service';
import { GuestLinkService } from './services/guest-link.service';
import { InvitationService } from './services/invitation.service';
import { InvitationLinkService } from './services/invitation-link.service';
import { PrintGuestLinkService } from './services/print-guest-link.service';

@Module({
  imports: [CommonModule, AuthModule],
  providers: [
    InvitationResolver,
    InvitationService,
    GuestRepository,
    GuestLinkRepository,
    PrintGuestLinkRepository,
    InvitationLinkRepository,
    InvitationLinkService,
    GuestLinkService,
    PrintGuestLinkService,
    GuestService,
    GuestLoader,
  ],
  exports: [
    InvitationService,
    GuestRepository,
    GuestLinkRepository,
    PrintGuestLinkRepository,
    InvitationLinkRepository,
    InvitationLinkService,
    GuestLinkService,
    PrintGuestLinkService,
    GuestService,
    GuestLoader,
  ],
})
export class InvitationModule {}
