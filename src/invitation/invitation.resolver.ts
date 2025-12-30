import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UpdateInvitationLinkInput } from 'src/auth/dto/update-invitation-link.input';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Role, Roles } from 'src/auth/roles.guard';
import { OkayResponse } from 'src/common/entities/okay-response';
import { PaginateInput } from 'src/common/entities/pagination.input';
import { SimpleInput } from 'src/common/entities/simple-input.input';
import { AttachGuestInput } from './dto/attach-guest.input';
import { CreateGuestInput } from './dto/create-guest.input';
import { CreateInvitationLinkInput } from './dto/create-invitation-link.input';
import { CreatePrintCardInput } from './dto/create-print-card.input';
import { DeleteGuestInput } from './dto/delete-guest.input';
import { FetchGuestInput } from './dto/fetch-guest.input';
import { InvitationFilterInput } from './dto/invitation-filter.input';
import { UpdateGuestInput } from './dto/update-guest.input';
import {
  GuestResponse,
  PaginatedGuestResponse,
} from './entities/guest.response';
import { GuestLinkResponse } from './entities/guest-link.response';
import {
  InvitationLinkResponse,
  PaginatedInvitationLinkResponse,
} from './entities/invitation-link.response';
import { GuestLoader } from './guest.loader';
import { GuestService } from './services/guest.service';
import { InvitationService } from './services/invitation.service';

@Resolver(InvitationLinkResponse)
export class InvitationResolver {
  constructor(
    private readonly invitationService: InvitationService,
    private readonly guestService: GuestService,
    readonly _guestLoader: GuestLoader,
  ) {}

  @Mutation(() => [GuestResponse!]!, {
    name: 'rsvp',
    description: 'Guests details submitted.',
  })
  rsvp(@Args('input') input: CreateGuestInput) {
    return this.invitationService.rsvp(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.ADMIN))
  @Mutation(() => GuestResponse!, {
    name: 'attachGuest',
    description: 'Attach a guest to an invitation.',
  })
  attachGuest(@Args('input') input: AttachGuestInput) {
    return this.invitationService.attachGuest(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.ADMIN))
  @Mutation(() => GuestResponse!, {
    name: 'updateGuest',
    description: "Update a guest's details...",
  })
  updateGuest(@Args('input') input: UpdateGuestInput) {
    return this.invitationService.updateGuest(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.CHIEF_ADMIN, Roles.SUPER_ADMIN))
  @Mutation(() => OkayResponse, {
    name: 'generateInviteLink',
    description: 'Generate invitation links for guests.',
  })
  generateInviteLink(@Args('input') input: CreateInvitationLinkInput) {
    return this.invitationService.createInvitation(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.CHIEF_ADMIN, Roles.SUPER_ADMIN))
  @Mutation(() => OkayResponse, {
    name: 'generatePrintCard',
    description: 'Generate print cards',
  })
  generatePrintCard(@Args('input') input: CreatePrintCardInput) {
    return this.invitationService.createCard(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.ADMIN))
  @Query(() => PaginatedInvitationLinkResponse, {
    name: 'invitationLinks',
    description: 'Get a list of invitation links.',
  })
  getInvitationLinks(
    @Args() paginateInput: PaginateInput,
    @Args('input', { nullable: true }) filter: InvitationFilterInput,
  ) {
    return this.invitationService.fetch(paginateInput, filter);
  }

  @Query(() => InvitationLinkResponse, {
    name: 'invitationLink',
    description: 'Get a single invitation link.',
  })
  getInvitationLink(@Args('input') { code }: SimpleInput) {
    return this.invitationService.get(code);
  }

  @Mutation(() => InvitationLinkResponse, {
    name: 'updateInvitationLink',
    description: 'Update a single invitation link.',
  })
  updateInvitationLink(@Args('input') input: UpdateInvitationLinkInput) {
    return this.invitationService.update(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.ADMIN))
  @Query(() => GuestLinkResponse, {
    name: 'invitation',
    description: `Get a single Invitation Card. This could refer to the e-copy or printed copy
         that has/does not yet have an associated guest record`,
  })
  getInvitationCard(@Args('input') { code }: SimpleInput) {
    return this.invitationService.getInvitation(code);
  }

  @Query(() => GuestResponse, {
    name: 'guest',
    description: 'Get a single guest data. Request made by guest user..',
  })
  getGuest(@Args('input') input: FetchGuestInput) {
    return this.guestService.findForGuest(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.SUPER_ADMIN))
  @Mutation(() => GuestResponse, {
    name: 'deleteGuest',
    description: 'Delete a single guest data. Request made by guest user..',
  })
  deleteGuest(@Args('input') input: DeleteGuestInput) {
    return this.guestService.delete(input);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.SUPER_ADMIN))
  @Mutation(() => OkayResponse, {
    name: 'resendInvitationMail',
    description: 'Resend invitation to guests',
  })
  resend(@Args() paginateInput: PaginateInput) {
    return this.invitationService.resend(paginateInput);
  }
 
  @UseGuards(JwtAuthGuard, Role(Roles.SUPER_ADMIN))
  @Mutation(() => OkayResponse, {
    name: 'sendThankYouMail',
    description: 'Send thank you mail to guests',
  })
  sendThankYouMail(@Args() paginateInput: PaginateInput) {
    return this.invitationService.thankYou(paginateInput);
  }

  @UseGuards(JwtAuthGuard, Role(Roles.ADMIN))
  @Query(() => PaginatedGuestResponse, {
    name: 'guests',
    description: 'Get a list of guests',
  })
  getGuests(@Args() paginateInput: PaginateInput) {
    return this.guestService.fetch(paginateInput);
  }
  // @ResolveField(() => [GuestResponse], {
  //   name: 'guests',
  //   description: 'Associated guests.',
  //   defaultValue: [],
  // })
  // async guests(@Parent() input: InvitationLinkResponse) {
  //   console.log(input)
  //   const guest = await this.guestLoader.loader.load(input._id);
  //   console.log('guests', guest);
  //   return guest;
  // }
}
