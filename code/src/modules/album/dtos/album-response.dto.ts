export class AlbumStickerResponseDto {
  id: string;
  albumId: string;
  stickerId: string;
  playerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class AlbumResponseDto {
  id: string;
  userId: string;
  stickers: AlbumStickerResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}
