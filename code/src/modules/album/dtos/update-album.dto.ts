import { IsOptional, IsUUID } from 'class-validator';

export class UpdateAlbumDto {
  @IsUUID()
  @IsOptional()
  userId?: string;
}
