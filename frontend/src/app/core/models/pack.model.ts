import { Sticker } from './sticker.model';

export interface Pack {
  id: string;
  name: string;
  price: string;
  stickerCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export type UserPackStatus = 'UNOPENED' | 'OPENED';

export interface UserPack {
  id: string;
  userId: string;
  packId: string;
  pack: Pack;
  status: UserPackStatus;
  openedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OpenPackResponse {
  pack: Pack;
  userPack: UserPack;
  stickers: Sticker[];
}
