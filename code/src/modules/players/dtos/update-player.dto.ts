import { IsEnum, IsOptional, IsString, IsUrl } from 'class-validator';
import { PlayerRarity } from '../entities/player.entity';

export class UpdatePlayerDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  team?: string;

  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @IsEnum(PlayerRarity)
  @IsOptional()
  rarity?: PlayerRarity;
}
