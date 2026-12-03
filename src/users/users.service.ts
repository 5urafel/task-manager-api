import { Injectable } from '@nestjs/common';
import type { Role, User } from './user.entity.js';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

@Injectable()
export class UsersService {
  // Classroom simplification: in a real project inject a repository /
  // PrismaService here. Data is lost when the server restarts.
  private users: User[] = [];
  private nextId = 1;

  create(input: CreateUserInput): User {
    const user: User = {
      id: this.nextId++,
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role,
      createdAt: new Date(),
    };
    this.users.push(user);
    return user;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email.toLowerCase());
  }

  findById(id: number): User | undefined {
    return this.users.find((u) => u.id === id);
  }
}
