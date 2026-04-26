import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CryptoModule } from '../../shared/crypto/crypto.module';
import { UserEntity } from '../users/entities/user.entity';
import { WalletController } from './controllers/wallet.controller';
import { WalletEntity } from './entities/wallet.entity';
import { WALLET_REPOSITORY } from './interfaces/wallet-repository.interface';
import { WALLET_SERVICE } from './interfaces/wallet-service.interface';
import { WalletRepository } from './repositories/wallet.repository';
import { WalletService } from './services/wallet.service';

@Module({
  imports: [TypeOrmModule.forFeature([WalletEntity, UserEntity]), CryptoModule],
  controllers: [WalletController],
  providers: [
    { provide: WALLET_REPOSITORY, useClass: WalletRepository },
    { provide: WALLET_SERVICE, useClass: WalletService },
  ],
  exports: [WALLET_REPOSITORY, WALLET_SERVICE],
})
export class WalletModule {}
