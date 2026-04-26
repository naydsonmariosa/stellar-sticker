import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CryptoModule } from '../../shared/crypto/crypto.module';
import { AlbumEntity } from '../album/entities/album.entity';
import { WalletModule } from '../wallet/wallet.module';
import { UsersController } from './controllers/users.controller';
import { UserEntity } from './entities/user.entity';
import { USERS_REPOSITORY } from './interfaces/users-repository.interface';
import { USERS_SERVICE } from './interfaces/users-service.interface';
import { UsersRepository } from './repositories/users.repository';
import { UsersService } from './services/users.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, AlbumEntity]),
    WalletModule,
    CryptoModule,
  ],
  controllers: [UsersController],
  providers: [
    { provide: USERS_REPOSITORY, useClass: UsersRepository },
    { provide: USERS_SERVICE, useClass: UsersService },
  ],
  exports: [USERS_REPOSITORY, USERS_SERVICE],
})
export class UsersModule {}
