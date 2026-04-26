import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WalletEntity } from '../entities/wallet.entity';
import { IWalletRepository } from '../interfaces/wallet-repository.interface';

@Injectable()
export class WalletRepository implements IWalletRepository {
  constructor(
    @InjectRepository(WalletEntity)
    private readonly repository: Repository<WalletEntity>,
  ) {}

  async create(wallet: Partial<WalletEntity>): Promise<WalletEntity> {
    return this.repository.save(this.repository.create(wallet));
  }

  async findAll(): Promise<WalletEntity[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<WalletEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByUserId(userId: string): Promise<WalletEntity | null> {
    return this.repository.findOne({ where: { userId } });
  }

  async findByPublicKey(publicKey: string): Promise<WalletEntity | null> {
    return this.repository.findOne({ where: { publicKey } });
  }

  async update(
    id: string,
    wallet: Partial<WalletEntity>,
  ): Promise<WalletEntity | null> {
    await this.repository.update(id, wallet);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
