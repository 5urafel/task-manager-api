import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';

/**
 * Global application setup shared by main.ts and the e2e tests,
 * so tests exercise the same pipeline as the real server.
 */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  // Helmet sets several security-related HTTP headers.
  app.use(helmet());

  // CORS is a browser policy that prevents a web page from making requests to a different domain than the one that served the web page.
  const origins = (
    config.get<string>('CORS_ORIGINS') ?? 'http://localhost:3001'
  )
    .split(',')
    .map((o) => o.trim());
  app.enableCors({ origin: origins, credentials: true });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties without validation decorators
      forbidNonWhitelisted: true, // reject unexpected properties instead
      transform: true, // convert payloads to DTO instances / types
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
}
