import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** Rejects requests without a valid, unexpired Bearer token. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
