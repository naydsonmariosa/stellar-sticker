import { PlayerRarity } from '../entities/player.entity';

export class PlayerResponseDto {
  id: string;
  name: string;
  team: string;
  imageUrl: string;
  rarity: PlayerRarity;
  createdAt: Date;
  updatedAt: Date;
}
