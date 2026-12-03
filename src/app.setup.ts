import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';

/**
 * Global application setup shared by main.ts and the e2e tests,
 * so tests exercise the same pipeline as the real server.
 */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties without validation decorators
      forbidNonWhitelisted: true, // reject unexpected properties instead
      transform: true, // convert payloads to DTO instances / types
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
}
