import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  IStickersRepository,
  STICKERS_REPOSITORY,
} from '../../stickers/interfaces/stickers-repository.interface';
import {
  IUsersRepository,
  USERS_REPOSITORY,
} from '../../users/interfaces/users-repository.interface';
import { AddStickerToAlbumDto } from '../dtos/add-sticker-to-album.dto';
import { AlbumResponseDto } from '../dtos/album-response.dto';
import { CreateAlbumDto } from '../dtos/create-album.dto';
import { UpdateAlbumDto } from '../dtos/update-album.dto';
import {
  ALBUM_REPOSITORY,
  IAlbumRepository,
} from '../interfaces/album-repository.interface';
import { IAlbumService } from '../interfaces/album-service.interface';
import { AlbumMapper } from '../mappers/album.mapper';

@Injectable()
export class AlbumService implements IAlbumService {
  constructor(
    @Inject(ALBUM_REPOSITORY)
    private readonly albumRepository: IAlbumRepository,
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
    @Inject(STICKERS_REPOSITORY)
    private readonly stickersRepository: IStickersRepository,
  ) {}

  async create(dto: CreateAlbumDto): Promise<AlbumResponseDto> {
    const user = await this.usersRepository.findById(dto.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingAlbum = await this.albumRepository.findByUserId(dto.userId);
    if (existingAlbum) {
      throw new ConflictException('User already has an album');
    }

    const album = await this.albumRepository.create({
      userId: dto.userId,
    });
    return AlbumMapper.toDto(album);
  }

  async findAll(): Promise<AlbumResponseDto[]> {
    const albums = await this.albumRepository.findAll();
    return albums.map(AlbumMapper.toDto);
  }

  async findById(id: string): Promise<AlbumResponseDto> {
    const album = await this.albumRepository.findById(id);
    if (!album) {
      throw new NotFoundException('Album not found');
    }
    return AlbumMapper.toDto(album);
  }

  async findByUserId(userId: string): Promise<AlbumResponseDto> {
    const album = await this.albumRepository.findByUserId(userId);
    if (album) {
      return AlbumMapper.toDto(album);
    }

    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const createdAlbum = await this.albumRepository.create({ userId });
    return AlbumMapper.toDto(createdAlbum);
  }

  async addSticker(
    id: string,
    dto: AddStickerToAlbumDto,
  ): Promise<AlbumResponseDto> {
    const album = await this.albumRepository.findById(id);
    if (!album) {
      throw new NotFoundException('Album not found');
    }

    const sticker = await this.stickersRepository.findById(dto.stickerId);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }

    if (sticker.ownerId !== album.userId) {
      throw new ConflictException('Sticker does not belong to album owner');
    }

    if (sticker.isInAlbum) {
      throw new ConflictException('Sticker is already in album');
    }

    const existingAlbumSticker =
      await this.albumRepository.findAlbumStickerByStickerId(sticker.id);
    if (existingAlbumSticker) {
      throw new ConflictException('Sticker is already in album');
    }

    const hasPlayerAlready = await this.albumRepository.hasStickerWithPlayerId(
      album.id,
      sticker.playerId,
    );
    if (hasPlayerAlready) {
      throw new ConflictException('Player already exists in album');
    }

    await this.albumRepository.addStickerAndMarkInAlbum(album.id, sticker.id);

    const updatedAlbum = await this.albumRepository.findById(id);
    if (!updatedAlbum) {
      throw new NotFoundException('Album not found');
    }
    return AlbumMapper.toDto(updatedAlbum);
  }

  async update(id: string, dto: UpdateAlbumDto): Promise<AlbumResponseDto> {
    const album = await this.albumRepository.findById(id);
    if (!album) {
      throw new NotFoundException('Album not found');
    }

    if (dto.userId) {
      const user = await this.usersRepository.findById(dto.userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }
    }

    const updatedAlbum = await this.albumRepository.update(id, dto);
    if (!updatedAlbum) {
      throw new NotFoundException('Album not found');
    }
    return AlbumMapper.toDto(updatedAlbum);
  }

  async delete(id: string): Promise<void> {
    const album = await this.albumRepository.findById(id);
    if (!album) {
      throw new NotFoundException('Album not found');
    }
    await this.albumRepository.delete(id);
  }
}
