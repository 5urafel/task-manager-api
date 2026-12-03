import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service.js';

/**
 * Public registration can never create staff, so (for this in-memory demo)
 * a staff account is seeded at startup from STAFF_EMAIL / STAFF_PASSWORD.
 * With a real database you would create staff via a migration or admin tool.
 */
@Injectable()
export class StaffSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(StaffSeeder.name);

  constructor(
    private readonly config: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async onApplicationBootstrap() {
    const email = this.config.get<string>('STAFF_EMAIL');
    const password = this.config.get<string>('STAFF_PASSWORD');
    if (!email || !password) return;
    if (this.usersService.findByEmail(email)) return;

    this.usersService.create({
      name: 'Staff',
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'staff',
    });
    this.logger.log(`Seeded staff account ${email}`);
  }
}
