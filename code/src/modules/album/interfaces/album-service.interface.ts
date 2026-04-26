import { AddStickerToAlbumDto } from '../dtos/add-sticker-to-album.dto';
import { AlbumResponseDto } from '../dtos/album-response.dto';
import { CreateAlbumDto } from '../dtos/create-album.dto';
import { UpdateAlbumDto } from '../dtos/update-album.dto';

export const ALBUM_SERVICE = Symbol('ALBUM_SERVICE');

export interface IAlbumService {
  create(dto: CreateAlbumDto): Promise<AlbumResponseDto>;
  findAll(): Promise<AlbumResponseDto[]>;
  findById(id: string): Promise<AlbumResponseDto>;
  findByUserId(userId: string): Promise<AlbumResponseDto>;
  addSticker(id: string, dto: AddStickerToAlbumDto): Promise<AlbumResponseDto>;
  update(id: string, dto: UpdateAlbumDto): Promise<AlbumResponseDto>;
  delete(id: string): Promise<void>;
}
