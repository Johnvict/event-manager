import { join } from 'node:path';
import { ApolloServerPluginLandingPageDisabled } from '@apollo/server/plugin/disabled';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { GraphQLModule } from '@nestjs/graphql';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
// import { CONFIG } from './config/configuration';
import { getAppConfig } from './common/app-config';
import { CommonModule } from './common/common.module';
import { ENV_TYPE } from './common/constants/constants';
import { formatError } from './common/errors/format-error';
import { RedirectMiddleware } from './common/middlewares/redirect.middleware';
import { FileModule } from './gallery/file.module';
import { InvitationModule } from './invitation/invitation.module';

@Module({
  imports: [
    SentryModule.forRoot(),
    PrometheusModule.register(),
    ConfigModule.forRoot({
      load: [() => getAppConfig('EVENT_MANAGER')],
      isGlobal: true,
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          context: ({ req }) => {
            return {
              req,
              // profileLoader: req.profileLoader
            };
          },
          plugins: [
            config.getOrThrow<string>('APP_ENV') === ENV_TYPE.PROD
              ? ApolloServerPluginLandingPageDisabled()
              : ApolloServerPluginLandingPageLocalDefault(),
          ],
          playground: false,
          introspection: config.getOrThrow<string>('APP_ENV') !== ENV_TYPE.PROD,
          autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
          formatError,
        };
      },
    }),
    EventEmitterModule.forRoot({ global: true }),
    AuthModule,
    CommonModule,
    InvitationModule,
    FileModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RedirectMiddleware).forRoutes('*');
  }
}
