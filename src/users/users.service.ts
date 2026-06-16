import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async search(query: string): Promise<Partial<User>[]> {
    return this.userRepository
      .createQueryBuilder('user')
      .where('user.name ILIKE :query OR user.whatsapp_number ILIKE :query', {
        query: `%${query}%`,
      })
      .select([
        'user.id',
        'user.uuid',
        'user.name',
        'user.avatar',
        'user.whatsappNumber',
      ])
      .getMany();
  }
}
