import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlockchainModule } from '../blockchain/blockchain.module';
import { PlayersModule } from '../players/players.module';
import { UsersModule } from '../users/users.module';
import { StickersController } from './controllers/stickers.controller';
import { StickerEntity } from './entities/sticker.entity';
import { STICKERS_REPOSITORY } from './interfaces/stickers-repository.interface';
import { STICKERS_SERVICE } from './interfaces/stickers-service.interface';
import { StickersRepository } from './repositories/stickers.repository';
import { StickersService } from './services/stickers.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([StickerEntity]),
    BlockchainModule,
    PlayersModule,
    UsersModule,
  ],
  controllers: [StickersController],
  providers: [
    { provide: STICKERS_REPOSITORY, useClass: StickersRepository },
    { provide: STICKERS_SERVICE, useClass: StickersService },
  ],
  exports: [STICKERS_REPOSITORY, STICKERS_SERVICE],
})
export class StickersModule {}
