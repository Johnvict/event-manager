import { InitSentry } from './common/app-config';

InitSentry('EVENT_MANAGER');

import { existsSync } from 'node:fs';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getAppConfig } from './config/configuration';

export let CONFIG: ReturnType<typeof getAppConfig>;
async function bootstrap() {
  // Log environment detection at startup
  const isDocker =
    process.env.DOCKER_ENV === 'true' || existsSync('/.dockerenv');
  console.log(`🔍 Environment Detection at Startup:`);
  console.log(`   - DOCKER_ENV: ${process.env.DOCKER_ENV}`);
  console.log(`   - /.dockerenv exists: ${existsSync('/.dockerenv')}`);
  console.log(`   - Running in Docker: ${isDocker}`);

  const app = await NestFactory.create(AppModule, { cors: true });

  const configService = app.get(ConfigService);
  CONFIG = getAppConfig(configService);

  app.useGlobalPipes(new ValidationPipe());
  // app.enableCors();
  await app.listen(`${CONFIG.APP.APP_PORT}`, () => {
    console.log(
      `🚀 ${CONFIG.APP.APP_NAME?.toUpperCase()}: Running on port ${CONFIG.APP.APP_PORT}`,
    );
  });
}
bootstrap();
