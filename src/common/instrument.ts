import * as Sentry from '@sentry/node';
import { GraphQLError } from 'graphql';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.APP_ENV,
  beforeSend(event, hint) {
    const error = hint?.originalException;
    if (error instanceof GraphQLError) {
      return null;
    }
    return event;
  },
  sendDefaultPii: true,
});
