import { StickerResponseDto } from '../dtos/sticker-response.dto';
import { StickerEntity } from '../entities/sticker.entity';

export class StickerMapper {
  static toDto(entity: StickerEntity): StickerResponseDto {
    return {
      id: entity.id,
      playerId: entity.playerId,
      ownerId: entity.ownerId,
      tokenId: entity.tokenId,
      isMinted: entity.isMinted,
      isInAlbum: entity.isInAlbum,
      status: entity.status,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
