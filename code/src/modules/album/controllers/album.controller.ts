import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AddStickerToAlbumDto } from '../dtos/add-sticker-to-album.dto';
import { AlbumResponseDto } from '../dtos/album-response.dto';
import { CreateAlbumDto } from '../dtos/create-album.dto';
import { UpdateAlbumDto } from '../dtos/update-album.dto';
import {
  ALBUM_SERVICE,
  IAlbumService,
} from '../interfaces/album-service.interface';

@Controller('albums')
export class AlbumController {
  constructor(
    @Inject(ALBUM_SERVICE)
    private readonly albumService: IAlbumService,
  ) {}

  @Post()
  create(@Body() dto: CreateAlbumDto): Promise<AlbumResponseDto> {
    return this.albumService.create(dto);
  }

  @Get()
  findAll(): Promise<AlbumResponseDto[]> {
    return this.albumService.findAll();
  }

  @Get('by-user/:userId')
  findByUserId(@Param('userId') userId: string): Promise<AlbumResponseDto> {
    return this.albumService.findByUserId(userId);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<AlbumResponseDto> {
    return this.albumService.findById(id);
  }

  @Post(':id/stickers')
  addSticker(
    @Param('id') id: string,
    @Body() dto: AddStickerToAlbumDto,
  ): Promise<AlbumResponseDto> {
    return this.albumService.addSticker(id, dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAlbumDto,
  ): Promise<AlbumResponseDto> {
    return this.albumService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.albumService.delete(id);
  }
}
