import { InputType, PartialType } from '@nestjs/graphql';
import { Guest } from '../schemas/guest.schema';

@InputType({ description: 'Update guest input' })
export class UpdateGuestInput extends PartialType(Guest) {}
