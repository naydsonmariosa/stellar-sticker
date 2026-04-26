import { UserPackResponseDto } from '../dtos/user-pack-response.dto';
import { UserPackEntity } from '../entities/user-pack.entity';
import { PackMapper } from './pack.mapper';

export class UserPackMapper {
  static toDto(entity: UserPackEntity): UserPackResponseDto {
    return {
      id: entity.id,
      userId: entity.userId,
      packId: entity.packId,
      pack: PackMapper.toDto(entity.pack),
      status: entity.status,
      openedAt: entity.openedAt,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
