import type { Request } from 'express';
import type { Role } from '../../users/user.entity.js';

/** The object JwtStrategy.validate() returns; Passport stores it on request.user. */
export interface AuthenticatedUser {
  userId: number;
  email: string;
  role: Role;
}

export type AuthenticatedRequest = Request & { user: AuthenticatedUser };
