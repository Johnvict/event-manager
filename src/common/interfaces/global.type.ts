import { Types } from 'mongoose';
import { User } from 'src/auth/user.schema';
import { UserTypeEnum } from '../enums/user-type.enum';

// @ts-expect-error
export type BaseDataValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | GenericObjectType
  | DataValueArray
  | BaseDataValue
  | (() => unknown);

type DataValueArray = BaseDataValue[];

export type GenericObjectType = {
  [key: string]: BaseDataValue;
};

export type AccessTokenPayload = {
  accessToken: string;
  expiresIn: string;
};

export type RefreshTokenPayload = {
  refreshToken: string;
  expiresIn: string;
};

export type OmittedModelFields =
  | '_id'
  | 'createdAt'
  | 'updatedAt'
  | 'refreshToken'
  | 'accessToken';

export type TokenPayload = {
  _id: Types.ObjectId;
  phone: string;
  type: UserTypeEnum;
};

export type GenericEnvValues = {
  APP_NAME: string;
  APP_ENV: string;
  APP_PORT: string;
  APP_URL: string;
  APP_LAUNCHED: string;
  APP_TIMEZONE: string;
  LOKI_URL: string;
  ENV_TYPE: {
    DEV: 'DEVELOPMENT';
    PROD: 'PRODUCTION';
  };
  TOOLS: {
    REDIS: {
      HOST: string;
      PORT: string;
      PASSWORD: string;
      DEFAULT_TTL: number;
    };
    SENTRY_DSN: string;
    LOKI_URL: string;
  };
};

export type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'verbose';

export type AuthRequest = Request & {
  headers: { authorization?: string };
  user: User;
};

export type QrCodePosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'center'
  | 'bottom-center';

export type EmailType = 'thank-you' | 'reminder' | 'thanks-for-coming';
export type EmailBaseType<T> = T & {
  to: string;
  name: string;
  subject?: string;
  mailType: EmailType;
  attachments?: EmailAttachMentType[];
};

export type EmailAttachMentType = {
  filename: string;
  content: Buffer;
  contentType: string;
};

export type IvGeneratorType = {
  fileBuffer: Buffer;
  fileUrl?: string;
  contentType: string;
  fileName: string;
};
