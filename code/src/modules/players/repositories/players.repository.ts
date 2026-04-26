import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { PlayerEntity, PlayerRarity } from '../entities/player.entity';
import { IPlayersRepository } from '../interfaces/players-repository.interface';

@Injectable()
export class PlayersRepository implements IPlayersRepository {
  constructor(
    @InjectRepository(PlayerEntity)
    private readonly repository: Repository<PlayerEntity>,
  ) {}

  async create(player: Partial<PlayerEntity>): Promise<PlayerEntity> {
    return this.repository.save(this.repository.create(player));
  }

  async findAll(): Promise<PlayerEntity[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<PlayerEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findRandomByRarity(
    rarity: PlayerRarity,
    manager?: EntityManager,
  ): Promise<PlayerEntity | null> {
    const repository = manager
      ? manager.getRepository(PlayerEntity)
      : this.repository;
    return repository
      .createQueryBuilder('player')
      .where('player.rarity = :rarity', { rarity })
      .orderBy('RANDOM()')
      .getOne();
  }

  async update(
    id: string,
    player: Partial<PlayerEntity>,
  ): Promise<PlayerEntity | null> {
    await this.repository.update(id, player);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
