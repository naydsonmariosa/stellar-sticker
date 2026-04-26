import { EntityManager } from 'typeorm';
import { PlayerEntity, PlayerRarity } from '../entities/player.entity';

export const PLAYERS_REPOSITORY = Symbol('PLAYERS_REPOSITORY');

export interface IPlayersRepository {
  create(player: Partial<PlayerEntity>): Promise<PlayerEntity>;
  findAll(): Promise<PlayerEntity[]>;
  findById(id: string): Promise<PlayerEntity | null>;
  findRandomByRarity(
    rarity: PlayerRarity,
    manager?: EntityManager,
  ): Promise<PlayerEntity | null>;
  update(
    id: string,
    player: Partial<PlayerEntity>,
  ): Promise<PlayerEntity | null>;
  delete(id: string): Promise<void>;
}
