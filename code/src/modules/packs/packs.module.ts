import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlayersModule } from '../players/players.module';
import { StickersModule } from '../stickers/stickers.module';
import { UsersModule } from '../users/users.module';
import { PacksController } from './controllers/packs.controller';
import { PackEntity } from './entities/pack.entity';
import { UserPackEntity } from './entities/user-pack.entity';
import { PACKS_REPOSITORY } from './interfaces/packs-repository.interface';
import { PACKS_SERVICE } from './interfaces/packs-service.interface';
import { PACK_RARITY_SERVICE } from './interfaces/pack-rarity-service.interface';
import { USER_PACKS_REPOSITORY } from './interfaces/user-packs-repository.interface';
import { PacksRepository } from './repositories/packs.repository';
import { UserPacksRepository } from './repositories/user-packs.repository';
import { PackRarityService } from './services/pack-rarity.service';
import { PacksService } from './services/packs.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PackEntity, UserPackEntity]),
    PlayersModule,
    StickersModule,
    UsersModule,
  ],
  controllers: [PacksController],
  providers: [
    { provide: PACKS_REPOSITORY, useClass: PacksRepository },
    { provide: USER_PACKS_REPOSITORY, useClass: UserPacksRepository },
    { provide: PACKS_SERVICE, useClass: PacksService },
    { provide: PACK_RARITY_SERVICE, useClass: PackRarityService },
  ],
  exports: [
    PACKS_REPOSITORY,
    USER_PACKS_REPOSITORY,
    PACKS_SERVICE,
    PACK_RARITY_SERVICE,
  ],
})
export class PacksModule {}
