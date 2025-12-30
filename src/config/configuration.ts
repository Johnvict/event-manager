import { ConfigService } from '@nestjs/config';
import { getCommonConfig } from 'src/common/app-config';

const config = (configService: ConfigService) => ({
  ...getCommonConfig(configService),
  JWT: {
    REFRESH: {
      SECRET: configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      EXPIRES_IN: configService.getOrThrow<string>('JWT_REFRESH_EXPIRATION'),
    },
    ACCESS: {
      SECRET: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      EXPIRES_IN: configService.getOrThrow<string>('JWT_ACCESS_EXPIRATION'),
    },
  },
});

export const getAppConfig = (
  configService: ConfigService,
): ReturnType<typeof config> => config(configService);
