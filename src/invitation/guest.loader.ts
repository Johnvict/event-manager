import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import { Types } from 'mongoose';
import { GuestService } from './services/guest.service';

@Injectable({ scope: Scope.REQUEST })
export class GuestLoader {
  constructor(private readonly guestService: GuestService) {}

  public readonly loader = new DataLoader(
    async (invitationLinkIds: Types.ObjectId[]) => {
      console.log(invitationLinkIds);
      const guests =
        await this.guestService.findManyByInvitationLinkId(invitationLinkIds);
      console.log(guests);
      if (!guests.length) return new Array(invitationLinkIds.length).fill([]);
      const guestMap = new Map(
        guests.map((guest) => [guest.invitationLinkId.toString(), guest]),
      );
      return (
        invitationLinkIds.map((invitationLinkId) =>
          guestMap.get(invitationLinkId.toString()),
        ) || []
      );
    },
  );
}
