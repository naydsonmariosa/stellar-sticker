import { PackResponseDto } from '../dtos/pack-response.dto';
import { PackEntity } from '../entities/pack.entity';

export class PackMapper {
  static toDto(entity: PackEntity): PackResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      price: entity.price,
      stickerCount: entity.stickerCount,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
