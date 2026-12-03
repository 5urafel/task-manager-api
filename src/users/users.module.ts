import { Module } from '@nestjs/common';
import { StaffSeeder } from './staff-seeder.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController],
  providers: [UsersService, StaffSeeder],
  exports: [UsersService], // AuthModule needs UsersService
})
export class UsersModule {}
