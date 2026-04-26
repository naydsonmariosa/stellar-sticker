import { StickerStatus } from './sticker-status.model';

export interface Sticker {
  id: string;
  playerId: string;
  ownerId: string;
  tokenId: string | null;
  isMinted: boolean;
  isInAlbum: boolean;
  status: StickerStatus;
  createdAt?: string;
  updatedAt?: string;
}
