import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IsEmail, IsOptional, Matches } from 'class-validator';
import { CryptoUtils, HashType } from 'src/common/utils/CryptoUtils';
import {
  VALIDATION_MESSAGE,
  VALIDATION_PATTERN,
} from '../common/constants/constants';
import { AbstractDocument } from '../common/database/abstract.schema';
import { UserTypeEnum } from '../common/enums/user-type.enum';

@InputType({ description: 'User input' })
@ObjectType({ description: 'User basic data' })
@Schema({ versionKey: false, timestamps: true })
export class User extends AbstractDocument {
  @Prop({
    type: String,
    required: true,
    unique: true,
    index: true,
  })
  @Matches(VALIDATION_PATTERN.PHONE, { message: VALIDATION_MESSAGE.PHONE })
  @Field(() => String!, { description: 'User phone number' })
  phone: string;

  @Prop({
    type: String,
    required: false,
    default: null,
  })
  @Field(() => String, { description: 'User first name', nullable: true })
  firstName?: string;

  @Prop({
    type: String,
    required: false,
    default: null,
  })
  @Field(() => String, { description: 'User last name', nullable: true })
  lastName?: string;

  @Prop({
    type: String,
    required: false,
    unique: true,
    sparse: true, // Allows for unique constraint on null values
  })
  @Field(() => String!, { description: 'User email', nullable: true })
  @IsOptional()
  @IsEmail({}, { message: VALIDATION_MESSAGE.EMAIL })
  email?: string;

  @Prop({
    type: String,
    required: true,
    default: null,
  })
  password?: string;

  @Prop({
    default: null,
    type: String,
    required: false,
  })
  accessToken?: string;

  @Prop({
    default: null,
    type: String,
    required: false,
  })
  refreshToken?: string;

  @Prop({
    type: String,
    required: true,
    default: UserTypeEnum.ADMIN,
  })
  @Field(() => UserTypeEnum!, { description: 'User account type' })
  type: UserTypeEnum;

  @Field(() => Date, { description: 'Date created' })
  createdAt?: Date;

  @Field(() => Date, { description: 'Date updated' })
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toObject', { virtuals: true });
UserSchema.set('toJSON', { virtuals: true });

// Hooks
UserSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password) {
    this.password = await CryptoUtils.hash(this.password, HashType.BCRYPT);
  }
  next();
});

UserSchema.pre('findOneAndUpdate', async function (next) {
  const update = this.getUpdate();
  if (
    (update && typeof update === 'object' && 'password' in update) ||
    // @ts-expect-error
    'password' in update.$set
  ) {
    this.setUpdate({
      ...update,
      $set: {
        // @ts-expect-error
        ...update.$set,
        // @ts-expect-error
        password: await CryptoUtils.hash(update.$set.password, HashType.BCRYPT),
      },
    });
  }

  if (
    update &&
    typeof update === 'object' &&
    // @ts-expect-error
    'refreshToken' in update.$set &&
    // @ts-expect-error
    !('accessToken' in update.$set)
  ) {
    await this.setUpdate({
      ...update,
      $set: {
        // @ts-expect-error
        refreshToken: update.$set.refreshToken
          ? // @ts-expect-error
            await CryptoUtils.hash(update.$set.refreshToken, HashType.ARGON)
          : null,
      },
    });

    next();
  }

  if (
    update &&
    typeof update === 'object' &&
    // @ts-expect-error
    'accessToken' in update.$set &&
    // @ts-expect-error
    'refreshToken' in update.$set
  ) {
    // @ts-expect-error
    const refreshToken = update.$set.refreshToken
      ? // @ts-expect-error
        await CryptoUtils.hash(update.$set.refreshToken, HashType.ARGON)
      : null;
    // @ts-expect-error
    const accessToken = update.$set.accessToken
      ? // @ts-expect-error
        await CryptoUtils.hash(update.$set.accessToken, HashType.ARGON)
      : null;
    this.setUpdate({
      ...update,
      refreshToken,
      accessToken,
    });
  }
  next();
});
