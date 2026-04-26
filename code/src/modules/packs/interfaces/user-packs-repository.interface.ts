import { EntityManager } from 'typeorm';
import { UserPackEntity, UserPackStatus } from '../entities/user-pack.entity';

export const USER_PACKS_REPOSITORY = Symbol('USER_PACKS_REPOSITORY');

export interface IUserPacksRepository {
  create(userPack: Partial<UserPackEntity>): Promise<UserPackEntity>;
  findByUserId(userId: string): Promise<UserPackEntity[]>;
  findById(id: string, manager?: EntityManager): Promise<UserPackEntity | null>;
  findFirstByUserAndPack(
    userId: string,
    packId: string,
    status: UserPackStatus,
    manager?: EntityManager,
  ): Promise<UserPackEntity | null>;
  update(
    id: string,
    userPack: Partial<UserPackEntity>,
    manager?: EntityManager,
  ): Promise<UserPackEntity | null>;
}
