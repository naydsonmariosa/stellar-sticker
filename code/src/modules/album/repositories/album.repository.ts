import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StickerEntity } from '../../stickers/entities/sticker.entity';
import { AlbumStickerEntity } from '../entities/album-sticker.entity';
import { AlbumEntity } from '../entities/album.entity';
import { IAlbumRepository } from '../interfaces/album-repository.interface';

@Injectable()
export class AlbumRepository implements IAlbumRepository {
  constructor(
    @InjectRepository(AlbumEntity)
    private readonly repository: Repository<AlbumEntity>,
    @InjectRepository(AlbumStickerEntity)
    private readonly albumStickerRepository: Repository<AlbumStickerEntity>,
  ) {}

  async create(album: Partial<AlbumEntity>): Promise<AlbumEntity> {
    return this.repository.save(this.repository.create(album));
  }

  async findAll(): Promise<AlbumEntity[]> {
    return this.repository.find({
      relations: { albumStickers: { sticker: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<AlbumEntity | null> {
    return this.repository.findOne({
      where: { id },
      relations: { albumStickers: { sticker: true } },
    });
  }

  async findByUserId(userId: string): Promise<AlbumEntity | null> {
    return this.repository.findOne({
      where: { userId },
      relations: { albumStickers: { sticker: true } },
    });
  }

  async addSticker(
    albumId: string,
    stickerId: string,
  ): Promise<AlbumStickerEntity> {
    return this.albumStickerRepository.save(
      this.albumStickerRepository.create({ albumId, stickerId }),
    );
  }

  async addStickerAndMarkInAlbum(
    albumId: string,
    stickerId: string,
  ): Promise<AlbumStickerEntity> {
    return this.repository.manager.transaction(async (manager) => {
      const albumStickerRepository = manager.getRepository(AlbumStickerEntity);
      const albumSticker = await albumStickerRepository.save(
        albumStickerRepository.create({ albumId, stickerId }),
      );

      await manager
        .getRepository(StickerEntity)
        .update(stickerId, { isInAlbum: true });

      return albumSticker;
    });
  }

  async findAlbumStickerByStickerId(
    stickerId: string,
  ): Promise<AlbumStickerEntity | null> {
    return this.albumStickerRepository.findOne({
      where: { stickerId },
      relations: { sticker: true },
    });
  }

  async hasStickerWithPlayerId(
    albumId: string,
    playerId: string,
  ): Promise<boolean> {
    const count = await this.albumStickerRepository
      .createQueryBuilder('albumSticker')
      .innerJoin(
        StickerEntity,
        'sticker',
        'sticker.id = albumSticker.stickerId',
      )
      .where('albumSticker.albumId = :albumId', { albumId })
      .andWhere('sticker.playerId = :playerId', { playerId })
      .getCount();

    return count > 0;
  }

  async update(
    id: string,
    album: Partial<AlbumEntity>,
  ): Promise<AlbumEntity | null> {
    await this.repository.update(id, album);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
