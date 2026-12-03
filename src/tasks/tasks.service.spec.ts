import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    service = new TasksService();
  });

  it('creates a task owned by the given user', () => {
    const task = service.create({ title: 'Write report' }, 7);
    expect(task).toMatchObject({ id: 1, title: 'Write report', description: '', ownerId: 7 });
  });

  it('returns only the tasks of the requested user', () => {
    service.create({ title: 'Mine one' }, 1);
    service.create({ title: 'Someone else' }, 2);
    service.create({ title: 'Mine two' }, 1);
    expect(service.findForUser(1).map((t) => t.title)).toEqual(['Mine one', 'Mine two']);
  });

  it('findAll returns every task', () => {
    service.create({ title: 'A task' }, 1);
    service.create({ title: 'B task' }, 2);
    expect(service.findAll()).toHaveLength(2);
  });

  describe('ownership', () => {
    it('lets the owner read, update and delete their task', () => {
      const task = service.create({ title: 'Original' }, 1);
      expect(service.findOne(task.id, 1).title).toBe('Original');
      expect(service.update(task.id, { title: 'Changed' }, 1).title).toBe('Changed');
      service.remove(task.id, 1);
      expect(service.findAll()).toHaveLength(0);
    });

    it('hides other users tasks behind a 404', () => {
      const task = service.create({ title: 'Private' }, 1);
      expect(() => service.findOne(task.id, 2)).toThrow(NotFoundException);
      expect(() => service.update(task.id, { title: 'Hijack' }, 2)).toThrow(NotFoundException);
      expect(() => service.remove(task.id, 2)).toThrow(NotFoundException);
      expect(service.findAll()).toHaveLength(1);
    });

    it('lets staff read any task but not edit or delete it', () => {
      const task = service.create({ title: 'Private' }, 1);
      expect(service.findOne(task.id, 99, true).id).toBe(task.id);
      expect(() => service.update(task.id, { title: 'x y z' }, 99)).toThrow(NotFoundException);
      expect(() => service.remove(task.id, 99)).toThrow(NotFoundException);
    });
  });
});
