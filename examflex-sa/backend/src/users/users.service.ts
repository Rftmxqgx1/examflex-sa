import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserSubject } from './entities/user-subject.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(UserSubject)
    private userSubjectsRepository: Repository<UserSubject>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(userId: string, updateData: Partial<User>): Promise<User> {
    await this.usersRepository.update(userId, updateData);
    return this.findById(userId);
  }

  async getSubjects(userId: string): Promise<UserSubject[]> {
    return this.userSubjectsRepository.find({
      where: { userId },
      order: { subjectName: 'ASC' },
    });
  }

  async addSubject(userId: string, subjectName: string): Promise<UserSubject> {
    const existing = await this.userSubjectsRepository.findOne({
      where: { userId, subjectName },
    });

    if (existing) {
      return existing;
    }

    const userSubject = this.userSubjectsRepository.create({
      userId,
      subjectName,
    });

    return this.userSubjectsRepository.save(userSubject);
  }

  async removeSubject(userId: string, subjectId: string): Promise<void> {
    await this.userSubjectsRepository.delete({ id: subjectId, userId });
  }
}
