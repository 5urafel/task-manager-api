import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import type { RequestWithId } from '../middleware/request-id.middleware.js';

/** Runs around the route handler: measures how long it took. */
@Injectable()
export class RequestTimeInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Timing');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const started = Date.now();
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - started;
        // The response has not been sent yet, so we can still add a header.
        res.setHeader('X-Response-Time', `${ms}ms`);
        this.logger.log(
          `${(req as RequestWithId).requestId} ${req.method} ${req.url.split('?')[0]} took ${ms}ms`,
        );
      }),
    );
  }
}
