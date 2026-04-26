import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { StickerEntity, StickerMintStatus } from '../entities/sticker.entity';
import { IStickersRepository } from '../interfaces/stickers-repository.interface';

@Injectable()
export class StickersRepository implements IStickersRepository {
  constructor(
    @InjectRepository(StickerEntity)
    private readonly repository: Repository<StickerEntity>,
  ) {}

  async create(
    sticker: Partial<StickerEntity>,
    manager?: EntityManager,
  ): Promise<StickerEntity> {
    const repository = manager
      ? manager.getRepository(StickerEntity)
      : this.repository;
    return repository.save(repository.create(sticker));
  }

  async findAll(): Promise<StickerEntity[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  async findById(
    id: string,
    manager?: EntityManager,
  ): Promise<StickerEntity | null> {
    const repository = manager
      ? manager.getRepository(StickerEntity)
      : this.repository;
    return repository.findOne({ where: { id } });
  }

  async findByOwnerId(ownerId: string): Promise<StickerEntity[]> {
    return this.repository.find({
      where: { ownerId },
      order: { createdAt: 'DESC' },
    });
  }

  async reserveMinting(id: string): Promise<boolean> {
    const result = await this.repository
      .createQueryBuilder()
      .update(StickerEntity)
      .set({ mintStatus: StickerMintStatus.MINTING })
      .where('id = :id', { id })
      .andWhere('"tokenId" IS NULL')
      .andWhere('"isMinted" = false')
      .andWhere('"isInAlbum" = false')
      .andWhere('"mintStatus" = :mintStatus', {
        mintStatus: StickerMintStatus.NOT_MINTED,
      })
      .execute();

    return result.affected === 1;
  }

  async completeMinting(
    id: string,
    tokenId: string,
  ): Promise<StickerEntity | null> {
    await this.repository.update(id, {
      tokenId,
      isMinted: true,
      mintStatus: StickerMintStatus.MINTED,
    });

    return this.findById(id);
  }

  async resetMinting(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(StickerEntity)
      .set({ mintStatus: StickerMintStatus.NOT_MINTED })
      .where('id = :id', { id })
      .andWhere('"mintStatus" = :mintStatus', {
        mintStatus: StickerMintStatus.MINTING,
      })
      .andWhere('"tokenId" IS NULL')
      .execute();
  }

  async markInAlbum(id: string): Promise<StickerEntity | null> {
    await this.repository.update(id, { isInAlbum: true });
    return this.findById(id);
  }

  async update(
    id: string,
    sticker: Partial<StickerEntity>,
  ): Promise<StickerEntity | null> {
    await this.repository.update(id, sticker);
    return this.findById(id);
  }

  async delete(id: string, manager?: EntityManager): Promise<void> {
    const repository = manager
      ? manager.getRepository(StickerEntity)
      : this.repository;
    await repository.delete(id);
  }
}
