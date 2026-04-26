import { IsUUID } from 'class-validator';

export class AddStickerToAlbumDto {
  @IsUUID()
  stickerId: string;
}
