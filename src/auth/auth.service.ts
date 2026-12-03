import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import type { RegisterDto } from './dto/register.dto.js';
import { MailService } from '../mail/mail.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = this.usersService.findByEmail(dto.email);
    if (existing) throw new ConflictException('Email already registered');

    // Never store a plain-text password: store a slow hash.
    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = this.usersService.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      role: 'user', // never accept a role from public registration input
    });

    // Email is an external service; MailService never throws, so a mail
    // outage cannot make registration fail after the user was created.
    await this.mailService.sendWelcomeEmail(user.email, user.name);

    // Never return the password or its hash.
    return {
      message: 'Account created',
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  async login(email: string, password: string) {
    const user = this.usersService.findByEmail(email);
    // Same message for "unknown email" and "wrong password" so attackers
    // cannot discover which emails are registered.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return { access_token: accessToken };
  }
}
