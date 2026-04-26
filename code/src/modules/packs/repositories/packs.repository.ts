import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PackEntity } from '../entities/pack.entity';
import { IPacksRepository } from '../interfaces/packs-repository.interface';

@Injectable()
export class PacksRepository implements IPacksRepository {
  constructor(
    @InjectRepository(PackEntity)
    private readonly repository: Repository<PackEntity>,
  ) {}

  async create(pack: Partial<PackEntity>): Promise<PackEntity> {
    return this.repository.save(this.repository.create(pack));
  }

  async findAll(): Promise<PackEntity[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<PackEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  async update(
    id: string,
    pack: Partial<PackEntity>,
  ): Promise<PackEntity | null> {
    await this.repository.update(id, pack);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
