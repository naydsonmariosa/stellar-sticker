import { IsEnum, IsNotEmpty, IsString, IsUrl } from 'class-validator';
import { PlayerRarity } from '../entities/player.entity';

export class CreatePlayerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  team: string;

  @IsUrl()
  imageUrl: string;

  @IsEnum(PlayerRarity)
  rarity: PlayerRarity;
}
