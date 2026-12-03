import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { RequestWithId } from '../middleware/request-id.middleware.js';

const titleCase = (name: string) =>
  name
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

/**
 * Turns every error into one consistent JSON shape:
 * { statusCode, error, message, requestId, path, timestamp }
 * Unexpected (non-HTTP) errors are logged in full but only a generic
 * message is returned, so internals never leak to the client.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Internal server error';
    let error = titleCase(HttpStatus[status] ?? 'Error');
    if (isHttp) {
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else {
        const b = body as { message?: string | string[]; error?: string };
        message = b.message ?? exception.message;
        error = b.error ?? error;
      }
    }

    const requestId = (req as RequestWithId).requestId;
    if (!isHttp) {
      this.logger.error(
        `${requestId} ${req.method} ${req.url}`,
        (exception as Error)?.stack,
      );
    }

    res.status(status).json({
      statusCode: status,
      error,
      message,
      requestId,
      path: req.url.split('?')[0],
      timestamp: new Date().toISOString(),
    });
  }
}
