import { PlayerResponseDto } from '../dtos/player-response.dto';
import { PlayerEntity } from '../entities/player.entity';

export class PlayerMapper {
  static toDto(entity: PlayerEntity): PlayerResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      team: entity.team,
      imageUrl: entity.imageUrl,
      rarity: entity.rarity,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
