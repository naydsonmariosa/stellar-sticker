import { IsUUID } from 'class-validator';

export class CreateAlbumDto {
  @IsUUID()
  userId: string;
}
