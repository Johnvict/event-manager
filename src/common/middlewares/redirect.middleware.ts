import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { ALLOWED_ENDPOINTS, REDIRECT_ENDPOINTS } from '../constants/constants';

@Injectable()
export class RedirectMiddleware implements NestMiddleware {
  logger = new Logger(RedirectMiddleware.name);
  use(req: Request, res: Response, next: NextFunction) {
    if (!ALLOWED_ENDPOINTS.includes(req.originalUrl.split('?')[0])) {
      const redirectTo =
        REDIRECT_ENDPOINTS[
          Math.ceil(Math.random() * REDIRECT_ENDPOINTS.length) - 1
        ];
      this.logger.log(`Endpoint is not allowed: ${req.originalUrl}`, {
        body: req.body,
        origin: req.headers.origin,
        referer: req.headers.referer,
        userAgent: req.headers['user-agent'],
        ip: req.rawHeaders?.[req.rawHeaders.indexOf('x-forwarded-for') + 1],
        url: req.originalUrl,
        redirectTo,
      });
      return res.redirect(redirectTo);
    }
    next();
  }
}
