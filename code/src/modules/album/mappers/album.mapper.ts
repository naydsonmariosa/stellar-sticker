import { AlbumResponseDto } from '../dtos/album-response.dto';
import { AlbumEntity } from '../entities/album.entity';

export class AlbumMapper {
  static toDto(entity: AlbumEntity): AlbumResponseDto {
    return {
      id: entity.id,
      userId: entity.userId,
      stickers: (entity.albumStickers ?? []).map((albumSticker) => ({
        id: albumSticker.id,
        albumId: albumSticker.albumId,
        stickerId: albumSticker.stickerId,
        playerId: albumSticker.sticker.playerId,
        createdAt: albumSticker.createdAt,
        updatedAt: albumSticker.updatedAt,
      })),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
