import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

export type RequestWithId = Request & { requestId: string };

/**
 * Runs before guards, pipes and controllers. It tags every request with a
 * unique id so one request can be followed through the logs.
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const requestId = randomUUID();
    (req as RequestWithId).requestId = requestId;
    res.setHeader('X-Request-ID', requestId);
    // Log method + path only (originalUrl may carry a query string; we never log bodies or tokens).
    this.logger.log(
      `${requestId} ${req.method} ${req.originalUrl.split('?')[0]}`,
    );
    next();
  }
}
