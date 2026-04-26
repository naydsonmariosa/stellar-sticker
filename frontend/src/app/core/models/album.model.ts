export interface AlbumSticker {
  id: string;
  albumId: string;
  stickerId: string;
  playerId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Album {
  id: string;
  userId: string;
  stickers: AlbumSticker[];
  createdAt?: string;
  updatedAt?: string;
}
