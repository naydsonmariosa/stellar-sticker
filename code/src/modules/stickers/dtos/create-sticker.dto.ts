import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateStickerDto {
  @IsUUID()
  playerId: string;

  @IsUUID()
  ownerId: string;

  @IsString()
  @IsOptional()
  tokenId?: string | null;
}
