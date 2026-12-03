import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { RequestTimeInterceptor } from './common/interceptors/request-time.interceptor.js';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js';
import { TasksModule } from './tasks/tasks.module.js';
import { UsersModule } from './users/users.module.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { MailModule } from './mail/mail.module.js';

@Module({
  imports: [
    // isGlobal: true lets every module inject ConfigService without importing ConfigModule.
    ConfigModule.forRoot({ isGlobal: true }),
    // Default limit for every route: 60 requests per minute per client.
    // Sensitive routes (login/register) use stricter @Throttle() limits.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    UsersModule,
    AuthModule,
    TasksModule,
    UploadsModule,
    MailModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global guard: every route is rate limited unless it opts out with @SkipThrottle().
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Registered as a provider (not app.useGlobalInterceptors) so it can use dependency injection.
    { provide: APP_INTERCEPTOR, useClass: RequestTimeInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestIdMiddleware)
      .forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}
