import { PackEntity } from '../entities/pack.entity';

export const PACKS_REPOSITORY = Symbol('PACKS_REPOSITORY');

export interface IPacksRepository {
  create(pack: Partial<PackEntity>): Promise<PackEntity>;
  findAll(): Promise<PackEntity[]>;
  findById(id: string): Promise<PackEntity | null>;
  update(id: string, pack: Partial<PackEntity>): Promise<PackEntity | null>;
  delete(id: string): Promise<void>;
}
