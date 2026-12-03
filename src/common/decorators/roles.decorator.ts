import { SetMetadata } from '@nestjs/common';
import type { Role } from '../../users/user.entity.js';

export const ROLES_KEY = 'roles';

/** Marks a route (or controller) as requiring one of the given roles. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
