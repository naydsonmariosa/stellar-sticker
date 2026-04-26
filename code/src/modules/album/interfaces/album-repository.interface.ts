import { AlbumStickerEntity } from '../entities/album-sticker.entity';
import { AlbumEntity } from '../entities/album.entity';

export const ALBUM_REPOSITORY = Symbol('ALBUM_REPOSITORY');

export interface IAlbumRepository {
  create(album: Partial<AlbumEntity>): Promise<AlbumEntity>;
  findAll(): Promise<AlbumEntity[]>;
  findById(id: string): Promise<AlbumEntity | null>;
  findByUserId(userId: string): Promise<AlbumEntity | null>;
  addSticker(albumId: string, stickerId: string): Promise<AlbumStickerEntity>;
  addStickerAndMarkInAlbum(
    albumId: string,
    stickerId: string,
  ): Promise<AlbumStickerEntity>;
  findAlbumStickerByStickerId(
    stickerId: string,
  ): Promise<AlbumStickerEntity | null>;
  hasStickerWithPlayerId(albumId: string, playerId: string): Promise<boolean>;
  update(id: string, album: Partial<AlbumEntity>): Promise<AlbumEntity | null>;
  delete(id: string): Promise<void>;
}
