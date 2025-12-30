import { DynamicModule, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/auth/user.schema';
import { File, FileSchema } from 'src/gallery/schemas/file.schema';
import { Guest, GuestSchema } from 'src/invitation/schemas/guest.schema';
import {
  GuestLink,
  GuestLinkSchema,
} from 'src/invitation/schemas/guest-link.schema';
import {
  InvitationLink,
  InvitationLinkSchema,
} from 'src/invitation/schemas/invitation-link.schema';
import {
  PrintGuestLink,
  PrintGuestLinkSchema,
} from 'src/invitation/schemas/print-guest-link.schema';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          uri: configService.getOrThrow('MONGO_URI'),
          dbName: configService.getOrThrow('MONGO_DB_NAME'),
        };
      },
    }),
  ],
})
export class DatabaseModule {
  // static forRootAsync(): DynamicModule {
  //   return MongooseModule.forRootAsync({
  //     inject: [ConfigService],
  //     useFactory: (configService: ConfigService) => {
  //       return {
  //         uri: configService.getOrThrow('MONGO_URI'),
  //         dbName: configService.getOrThrow('MONGO_DB_NAME'),
  //       };
  //     },
  //   });
  // }

  static forFeature(): DynamicModule {
    return MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Guest.name, schema: GuestSchema },
      { name: InvitationLink.name, schema: InvitationLinkSchema },
      { name: GuestLink.name, schema: GuestLinkSchema },
      { name: PrintGuestLink.name, schema: PrintGuestLinkSchema },
      { name: File.name, schema: FileSchema },
    ]);
  }
}
