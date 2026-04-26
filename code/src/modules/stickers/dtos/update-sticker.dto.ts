import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { StickerStatus } from '../entities/sticker.entity';

export class UpdateStickerDto {
  @IsUUID()
  @IsOptional()
  playerId?: string;

  @IsUUID()
  @IsOptional()
  ownerId?: string;

  @IsString()
  @IsOptional()
  tokenId?: string | null;

  @IsEnum(StickerStatus)
  @IsOptional()
  status?: StickerStatus;
}
