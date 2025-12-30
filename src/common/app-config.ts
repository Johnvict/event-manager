import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ConfigService } from '@nestjs/config';
import * as Sentry from '@sentry/node';
import { GraphQLError } from 'graphql';
import * as yaml from 'js-yaml';
import { GenericObjectType } from './interfaces/global.type';

const YAML_CONFIG_FILENAME = 'config.yaml';
const directories: string[] = [process.cwd(), YAML_CONFIG_FILENAME];

export function getAppConfig(_appName) {
  const config = yaml.load(
    readFileSync(join(...directories), 'utf8'),
  ) as Record<string, GenericObjectType>;

  return {
    ...config.common,
  };
}

export function InitSentry(appName: string) {
  const { SENTRY_DSN, APP_ENV } = getAppConfig(appName);
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: APP_ENV,
    beforeSend(event, hint) {
      const error = hint?.originalException;
      if (error instanceof GraphQLError) {
        return null;
      }
      return event;
    },
    sendDefaultPii: true,
  });
}

export function getCommonConfig(configService: ConfigService) {
  return {
    APP: {
      APP_NAME: configService.get<string>('APP_NAME'),
      APP_ENV: configService.get<string>('APP_ENV'),
      APP_DEBUG: configService.get<string>('APP_DEBUG'),
      APP_LAUNCHED: configService.get<boolean>('APP_LAUNCHED'),
      APP_PORT: configService.get<number>('APP_PORT'),
      APP_URL: configService.get<string>('APP_URL'),
      APP_TIMEZONE: configService.get<string>('APP_TIMEZONE'),
      LOKI_URL: configService.get<string>('LOKI_URL'),
      ENV_TYPE: {
        DEV: 'DEVELOPMENT',
        PROD: 'PRODUCTION',
      },
    },

    THEME: {
      COLOR: {
        PRIMARY_COLOR: configService.get<string>('THEME_PRIMARY_COLOR'),
        SECONDARY_COLOR: configService.get<string>('THEME_SECONDARY_COLOR'),
      },
    },

    ENCRYPTION_SECRET: configService.get<string>('ENCRYPTION_SECRET'),

    JWT: {
      REFRESH: {
        SECRET: configService.get<string>('JWT_REFRESH_SECRET'),
        EXPIRES_IN: configService.get<string>('JWT_REFRESH_EXPIRATION'),
      },
      ACCESS: {
        SECRET: configService.get<string>('JWT_ACCESS_SECRET'),
        EXPIRES_IN: configService.get<string>('JWT_ACCESS_EXPIRATION'),
      },
    },

    AWS: {
      REGION: configService.get<string>('AWS_S3_REGION'),
      ACCESS_KEY_ID: configService.get<string>('AWS_ACCESS_KEY'),
      SECRET_ACCESS_KEY: configService.get<string>('AWS_SECRET_ACCESS_KEY'),
      S3_BUCKET_NAME: configService.get<string>('AWS_S3_BUCKET'),
    },

    MAIL: {
      USERNAME: configService.get<string>('MAIL_USERNAME'),
      PASSWORD: configService.get<string>('MAIL_PASSWORD'),
      USERNAME_ZOHO: configService.get<string>('MAIL_USERNAME_ZOHO'),
      PASSWORD_ZOHO: configService.get<string>('MAIL_PASSWORD_ZOHO'),
      FROM_ADDRESS: configService.get<string>('MAIL_FROM_ADDRESS'),
      FROM_FROM_NAME: configService.get<string>('MAIL_FROM_NAME'),
    },

    DATABASE: {
      URL: configService.get<string>('MONGO_URI'),
      DB_NAME: configService.get<string>('MONGO_DB_NAME'),
    },

    REDIS: {
      HOST: configService.get<string>('REDIS_HOST'),
      PORT: configService.get<string>('REDIS_PORT'),
      PASSWORD: configService.get<string>('REDIS_PASSWORD'),
      DEFAULT_TTL: Number(
        configService.get<number>('CACHE_DEFAULT_TTL') || 240,
      ),
    },
    QR_API: {
      URL: configService.get<string>('QR_API_URL'),
    },
  };
}
