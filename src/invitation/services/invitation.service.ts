import { Injectable, Logger } from '@nestjs/common';
import { UpdateInvitationLinkInput } from 'src/auth/dto/update-invitation-link.input';
import { OkayResponse } from 'src/common/entities/okay-response';
import { PaginateInput } from 'src/common/entities/pagination.input';
import { LinkStatusEnum } from 'src/common/enums/link-status.enum';
import { LinkTypeEnum } from 'src/common/enums/link-type.enum';
import { ErrorCode } from 'src/common/errors/error-codes';
import { KnownError } from 'src/common/errors/known-error';
import { IvGeneratorType } from 'src/common/interfaces/global.type';
import { EmailService } from 'src/common/services/email.service';
import { ImageOverlayService } from 'src/common/services/image-overlay.service';
import { QrCodeService } from 'src/common/services/qr-code.service';
import { DelayedProcessor } from 'src/common/utils/delayed-processor.util';
import { CONFIG } from 'src/main';
import { AttachGuestInput } from '../dto/attach-guest.input';
import { CreateGuestInput } from '../dto/create-guest.input';
import { CreateInvitationLinkInput } from '../dto/create-invitation-link.input';
import { CreatePrintCardInput } from '../dto/create-print-card.input';
import { InvitationFilterInput } from '../dto/invitation-filter.input';
import { UpdateGuestInput } from '../dto/update-guest.input';
import { GuestService } from './guest.service';
import { GuestLinkService } from './guest-link.service';
import { InvitationLinkService } from './invitation-link.service';
import { PrintGuestLinkService } from './print-guest-link.service';

@Injectable()
export class InvitationService {
  private readonly logger = new Logger(InvitationService.name);
  constructor(
    private readonly invitationLinkService: InvitationLinkService,
    private readonly guestService: GuestService,
    private readonly guestLinkService: GuestLinkService,
    readonly _printGuestLinkService: PrintGuestLinkService,
    private readonly imageService: ImageOverlayService,
    private readonly qrCodeService: QrCodeService,
    private readonly emailService: EmailService,
  ) {}

  async rsvp(input: CreateGuestInput) {
    await this.invitationLinkService.verify(
      { _id: input.invitationLinkId },
      input.guests.length,
    );

    const { existingGuests, newGuests: guests } =
      await this.guestService.create(input);

    const intendedRecords: Record<string, unknown>[] = [];
    for (const guest of guests) {
      const invitationCard: IvGeneratorType = await this.imageService.generate(
        await this.qrCodeService.create(guest.link.code),
        'bottom-center',
        guest._id.toString(),
        `${guest.title} ${guest.firstName} ${guest.lastName}`,
      );

      guest.link.invitationCardUrl = invitationCard.fileUrl;
      if (guest.email) {
        this.emailService.sendMail({
          guestUrl: `${CONFIG.APP.APP_URL}?guest=${guest.link.code}`,
          to: guest.email,
          subject: 'Event Invitation',
          name: guest.firstName,
          mailType: 'thank-you',
          attachments: [
            {
              content: invitationCard.fileBuffer,
              filename: `${guest.link.code}.jpg`,
              contentType: invitationCard.contentType,
            },
          ],
        });
      }

      intendedRecords.push({
        updateOne: {
          filter: { guestId: guest._id },
          update: {
            $set: {
              invitationCardUrl: invitationCard.fileUrl,
            },
          },
        },
      });
    }

    if (guests.length) {
      await this.guestLinkService.updateMany(intendedRecords);
      await this.invitationLinkService.setUse(
        { _id: input.invitationLinkId },
        guests.length,
      );
    }

    let guestsIDs = guests.map(({ _id }) => _id);
    const existingGuestsIDs = existingGuests.map(({ _id }) => _id);

    guestsIDs = guestsIDs.concat(existingGuestsIDs);

    return this.guestService.findMany(guestsIDs);
  }

  // Calculate static countdown
  private calculateCountdown(): string {
    const now = new Date();
    const eventDate = new Date('2025-10-25T10:00:00+01:00'); // WAT timezone

    const diffInMs = eventDate.getTime() - now.getTime();
    if (diffInMs <= 0) return 'The big day is here!';

    const days = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (diffInMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
    );
    const minutes = Math.floor((diffInMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffInMs % (1000 * 60)) / 1000);

    let countdown = '';
    if (days > 0) countdown += `${days} day${days > 1 ? 's' : ''}`;
    if (hours > 0)
      countdown += `${days > 0 ? ', ' : ''}${hours} hour${hours > 1 ? 's' : ''}`;
    if (minutes > 0)
      countdown += `${days > 0 || hours > 0 ? ', ' : ''}${minutes} minute${minutes > 1 ? 's' : ''}`;
    if (seconds > 0 || (days === 0 && hours === 0 && minutes === 0)) {
      countdown += `${days > 0 || hours > 0 || minutes > 0 ? ', ' : ''}${seconds} second${seconds > 1 ? 's' : ''}`;
    }

    return countdown || 'Moments away!';
  }

  async resend(paginateInput: PaginateInput): Promise<OkayResponse> {
    const { items: guests } = await this.guestService.fetch(paginateInput);

    let totalSent = 0;
    const processor = new DelayedProcessor(this.logger);
    processor.process(
      guests.map((guest) => ({
        id: guest._id.toString(),
        data: guest,
      })),
      {
        delayMs: 200,
        processFn: async ({ data: guest }) => {
          totalSent++;
          const invitationCard: IvGeneratorType =
            await this.imageService.generate(
              await this.qrCodeService.create(guest.link.code),
              'bottom-center',
              guest._id.toString(),
              `${guest.title} ${guest.firstName} ${guest.lastName}`,
            );
          const countdownText = this.calculateCountdown();
          if (guest.email) {
            this.emailService.sendMail({
              guestUrl: `${CONFIG.APP.APP_URL}?guest=${guest.link.code}`,
              countdownText,
              to: guest.email,
              subject: `⏰ ${countdownText} Until The Event!`,
              name: guest.firstName,
              mailType: 'reminder',
              attachments: [
                {
                  content: invitationCard.fileBuffer,
                  filename: `${guest.link.code}.jpg`,
                  contentType: invitationCard.contentType,
                },
              ],
            });
          }
        },
        onSuccess: async (guest, __) => {
          this.logger.log(
            `Resent invitation to ${`${guest.data.firstName} ${guest.data.lastName}`}`,
          );
          // totalSent++;
        },
        onFailure: async ({ data: guest }, error) => {
          this.logger.error(
            `Failed to resend invitation to ${guest._id}`,
            error,
          );
        },
        logger: this.logger,
      },
    );

    this.logger.log(`Invitation resent to ${totalSent} guests in total`);
    return { message: 'Resend in progress', status: 'OK' };
  }

  async thankYou(paginateInput: PaginateInput): Promise<OkayResponse> {
    const { items: guests } = await this.guestService.fetch(paginateInput);
    const intendedUpdates: Record<string, unknown>[] = [];
    const sentTo: Record<string, unknown>[] = [];
    const totalSent = 0;
    const processor = new DelayedProcessor(this.logger);
    processor.process(
      guests.map((guest, index) => ({
        id: guest._id.toString(),
        data: guest,
        isLast: index === guests.length - 1,
      })),
      {
        delayMs: 500,
        processFn: async ({ data: guest, isLast }) => {
          if (sentTo[guest.email] && paginateInput.page > 1) {
            this.logger.log(
              `Skipping duplicate thank-you email to ${guest.email}`,
            );

            if (isLast === true) {
              this.guestService.updateMany(intendedUpdates);
            }
            return;
          }
          if (guest.email && !guest.thankYouEmailSent) {
            this.emailService.sendMail({
              guestUrl: `${CONFIG.APP.APP_URL}?guest=${guest.link.code}`,
              to: guest.email,
              subject: `Thank You for Making Our Day Unforgettable 💕`,
              name: guest.firstName,
              mailType: 'thanks-for-coming',
              from: '"Event RSVP" <hello@event.rsvp>',
              attachments: [],
            });
          }

          if (isLast === true) {
            this.guestService.updateMany(intendedUpdates);
          }
        },
        onSuccess: async (guest, __) => {
          sentTo[guest.data.email] = true;
          intendedUpdates.push({
            updateOne: {
              filter: { email: guest.data.email },
              update: {
                $set: {
                  thankYouEmailSent: true,
                },
              },
            },
          });
          this.logger.log(
            `Thank-you email sent to ${`${guest.data.firstName} ${guest.data.lastName}`}: ${guest.data.email}`,
          );
        },
        onFailure: async ({ data: guest }, error) => {
          this.logger.error(
            `Failed to resend invitation to ${guest._id}`,
            error,
          );
        },
        logger: this.logger,
      },
    );

    this.logger.log(`Thank you mail sent to ${totalSent} guests in total`);
    return { message: 'Resend in progress', status: 'OK' };
  }

  async attachGuest(input: AttachGuestInput) {
    const link = await this.guestLinkService.get({ code: input.code });
    await KnownError.ifNotFound(
      link,
      ErrorCode.NOT_FOUND,
      'Guest link not found',
    );

    const guest = await this.guestService.createSingle(input);

    const invitationCardUrl = await this.imageService.generate(
      await this.qrCodeService.create(link.code),
      'bottom-center',
      guest._id.toString(),
      `${guest.title} ${guest.firstName} ${guest.lastName}`,
    );

    guest.link = await this.guestLinkService.update({
      _id: link._id,
      invitationCardUrl: invitationCardUrl.fileUrl,
      guestId: guest._id,
      type: LinkTypeEnum.GUEST,
      status: LinkStatusEnum.USED,
    });
    // TODO: Send email to guests

    return guest;
  }

  createInvitation(input: CreateInvitationLinkInput) {
    return this.invitationLinkService.create(input);
  }
  updateGuest(input: UpdateGuestInput) {
    return this.guestService.update(input);
  }

  async createCard({ count }: CreatePrintCardInput) {
    const cardData = await this.guestLinkService.createPrinted(count);

    for (const { code } of cardData) {
      await setTimeout(async () => {
        await this.imageService.generate(
          await this.qrCodeService.create(code),
          'bottom-right',
          code,
          code,
        );
      }, 500);
    }

    return {
      message: `${count} printable invitation card(s) generated successfully`,
      status: 'OK',
    };
  }

  fetch(paginateInput: PaginateInput, filter?: InvitationFilterInput) {
    return this.invitationLinkService.paginate(paginateInput, filter);
  }

  get(code: string) {
    return this.invitationLinkService.get({ code });
  }

  async update(input: UpdateInvitationLinkInput) {
    return this.invitationLinkService.update(input);
  }

  async getInvitation(code: string) {
    const invitation = await this.guestLinkService.get({ code });
    await KnownError.ifNotFound(
      invitation,
      ErrorCode.NOT_FOUND,
      'Invitation not found',
    );
    return invitation;
  }
}
