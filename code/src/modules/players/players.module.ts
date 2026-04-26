import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlayersController } from './controllers/players.controller';
import { PlayerEntity } from './entities/player.entity';
import { PLAYERS_REPOSITORY } from './interfaces/players-repository.interface';
import { PLAYERS_SERVICE } from './interfaces/players-service.interface';
import { PlayersRepository } from './repositories/players.repository';
import { PlayersService } from './services/players.service';

@Module({
  imports: [TypeOrmModule.forFeature([PlayerEntity])],
  controllers: [PlayersController],
  providers: [
    { provide: PLAYERS_REPOSITORY, useClass: PlayersRepository },
    { provide: PLAYERS_SERVICE, useClass: PlayersService },
  ],
  exports: [PLAYERS_REPOSITORY, PLAYERS_SERVICE],
})
export class PlayersModule {}
