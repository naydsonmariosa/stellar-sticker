import { StickerStatus } from '../entities/sticker.entity';

export class StickerResponseDto {
  id: string;
  playerId: string;
  ownerId: string;
  tokenId: string | null;
  isMinted: boolean;
  isInAlbum: boolean;
  status: StickerStatus;
  createdAt: Date;
  updatedAt: Date;
}
