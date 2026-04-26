import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StickersModule } from '../stickers/stickers.module';
import { UsersModule } from '../users/users.module';
import { AlbumController } from './controllers/album.controller';
import { AlbumStickerEntity } from './entities/album-sticker.entity';
import { AlbumEntity } from './entities/album.entity';
import { ALBUM_REPOSITORY } from './interfaces/album-repository.interface';
import { ALBUM_SERVICE } from './interfaces/album-service.interface';
import { AlbumRepository } from './repositories/album.repository';
import { AlbumService } from './services/album.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AlbumEntity, AlbumStickerEntity]),
    UsersModule,
    StickersModule,
  ],
  controllers: [AlbumController],
  providers: [
    { provide: ALBUM_REPOSITORY, useClass: AlbumRepository },
    { provide: ALBUM_SERVICE, useClass: AlbumService },
  ],
  exports: [ALBUM_REPOSITORY, ALBUM_SERVICE],
})
export class AlbumModule {}
