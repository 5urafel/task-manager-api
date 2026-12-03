import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import type { Task } from './task.entity.js';

@Injectable()
export class TasksService {
  private tasks: Task[] = [];
  private nextId = 1;

  create(dto: CreateTaskDto, userId: number): Task {
    const task: Task = {
      id: this.nextId++,
      title: dto.title,
      description: dto.description ?? '',
      ownerId: userId, // comes from the verified JWT, never from client JSON
      createdAt: new Date(),
    };
    this.tasks.push(task);
    return task;
  }

  findForUser(userId: number): Task[] {
    return this.tasks.filter((task) => task.ownerId === userId);
  }

  findAll(): Task[] {
    return this.tasks;
  }

  /**
   * Ownership rule: look the task up by BOTH id and owner, so changing the
   * id in the URL can never reveal someone else's task. Staff may read any
   * task. A missing and a foreign task look identical (404) on purpose.
   */
  findOne(id: number, userId: number, isStaff = false): Task {
    const task = this.tasks.find(
      (t) => t.id === id && (isStaff || t.ownerId === userId),
    );
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  update(id: number, dto: UpdateTaskDto, userId: number): Task {
    const task = this.findOne(id, userId); // owner only, even for staff
    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    return task;
  }

  remove(id: number, userId: number): { message: string } {
    const task = this.findOne(id, userId); // owner only, even for staff
    this.tasks = this.tasks.filter((t) => t.id !== task.id);
    return { message: 'Task deleted' };
  }
}
