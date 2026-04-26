import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { UserPackEntity, UserPackStatus } from '../entities/user-pack.entity';
import { IUserPacksRepository } from '../interfaces/user-packs-repository.interface';

@Injectable()
export class UserPacksRepository implements IUserPacksRepository {
  constructor(
    @InjectRepository(UserPackEntity)
    private readonly repository: Repository<UserPackEntity>,
  ) {}

  async create(userPack: Partial<UserPackEntity>): Promise<UserPackEntity> {
    const createdUserPack = await this.repository.save(
      this.repository.create(userPack),
    );
    return this.findById(createdUserPack.id) as Promise<UserPackEntity>;
  }

  async findByUserId(userId: string): Promise<UserPackEntity[]> {
    return this.repository.find({
      where: { userId },
      relations: { pack: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(
    id: string,
    manager?: EntityManager,
  ): Promise<UserPackEntity | null> {
    const repository = manager
      ? manager.getRepository(UserPackEntity)
      : this.repository;
    return repository.findOne({
      where: { id },
      relations: { pack: true },
    });
  }

  async findFirstByUserAndPack(
    userId: string,
    packId: string,
    status: UserPackStatus,
    manager?: EntityManager,
  ): Promise<UserPackEntity | null> {
    const repository = manager
      ? manager.getRepository(UserPackEntity)
      : this.repository;
    return repository.findOne({
      where: { userId, packId, status },
      relations: { pack: true },
      order: { createdAt: 'ASC' },
    });
  }

  async update(
    id: string,
    userPack: Partial<UserPackEntity>,
    manager?: EntityManager,
  ): Promise<UserPackEntity | null> {
    const repository = manager
      ? manager.getRepository(UserPackEntity)
      : this.repository;
    await repository.update(id, userPack);
    return this.findById(id, manager);
  }
}
