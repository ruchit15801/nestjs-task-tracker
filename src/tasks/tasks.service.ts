import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { ObjectId } from 'mongodb';
import { Task, TaskPriority, TaskStatus } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TeamMember } from '../teams/entities/team-member.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: MongoRepository<Task>,
    @InjectRepository(TeamMember)
    private readonly membersRepository: MongoRepository<TeamMember>,
  ) {}

  async create(dto: CreateTaskDto) {
    const task = this.tasksRepository.create({
      title: dto.title,
      description: dto.description,
      dueDate: new Date(dto.dueDate),
      status: dto.status ?? TaskStatus.PENDING,
      priority: dto.priority ?? TaskPriority.MEDIUM,
    });
    if (dto.assigneeId) {
      task.assigneeId = await this.resolveAssigneeId(dto.assigneeId);
    }
    const saved = await this.tasksRepository.save(task);
    const assignee = saved.assigneeId
      ? await this.membersRepository.findOneBy({ _id: saved.assigneeId })
      : null;
    return { ...saved, assignee };
  }

  async findAll() {
    const tasks = await this.tasksRepository.find({
      order: { dueDate: 'ASC' },
    });
    return Promise.all(
      tasks.map(async (task) => {
        if (!task.assigneeId) {
          return { ...task, assignee: null };
        }
        const assignee = await this.membersRepository.findOneBy({
          _id: task.assigneeId,
        });
        return { ...task, assignee: assignee ?? null };
      }),
    );
  }

  async update(id: string, dto: UpdateTaskDto) {
    const objectId = new ObjectId(id);
    const task = await this.tasksRepository.findOneBy({ _id: objectId });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (dto.title !== undefined) {
      task.title = dto.title;
    }
    if (dto.description !== undefined) {
      task.description = dto.description;
    }
    if (dto.dueDate !== undefined) {
      task.dueDate = new Date(dto.dueDate);
    }
    if (dto.status !== undefined) {
      task.status = dto.status;
    }
    if (dto.priority !== undefined) {
      task.priority = dto.priority;
    }
    if (dto.assigneeId !== undefined) {
      task.assigneeId = dto.assigneeId
        ? await this.resolveAssigneeId(dto.assigneeId)
        : null;
    }
    const saved = await this.tasksRepository.save(task);
    const assignee = saved.assigneeId
      ? await this.membersRepository.findOneBy({ _id: saved.assigneeId })
      : null;
    return { ...saved, assignee };
  }

  private async resolveAssigneeId(memberId: string) {
    const id = new ObjectId(memberId);
    const member = await this.membersRepository.findOneBy({ _id: id });
    if (!member) {
      throw new NotFoundException('Team member not found');
    }
    return member._id;
  }
}
