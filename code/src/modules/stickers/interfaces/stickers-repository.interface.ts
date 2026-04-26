import { EntityManager } from 'typeorm';
import { StickerEntity } from '../entities/sticker.entity';

export const STICKERS_REPOSITORY = Symbol('STICKERS_REPOSITORY');

export interface IStickersRepository {
  create(
    sticker: Partial<StickerEntity>,
    manager?: EntityManager,
  ): Promise<StickerEntity>;
  findAll(): Promise<StickerEntity[]>;
  findById(id: string, manager?: EntityManager): Promise<StickerEntity | null>;
  findByOwnerId(ownerId: string): Promise<StickerEntity[]>;
  reserveMinting(id: string): Promise<boolean>;
  completeMinting(id: string, tokenId: string): Promise<StickerEntity | null>;
  resetMinting(id: string): Promise<void>;
  markInAlbum(id: string): Promise<StickerEntity | null>;
  update(
    id: string,
    sticker: Partial<StickerEntity>,
  ): Promise<StickerEntity | null>;
  delete(id: string, manager?: EntityManager): Promise<void>;
}
