import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CryptoModule } from '../../shared/crypto/crypto.module';
import { PlayerEntity } from '../players/entities/player.entity';
import { PLAYERS_REPOSITORY } from '../players/interfaces/players-repository.interface';
import { PlayersRepository } from '../players/repositories/players.repository';
import { StickerEntity } from '../stickers/entities/sticker.entity';
import { STICKERS_REPOSITORY } from '../stickers/interfaces/stickers-repository.interface';
import { StickersRepository } from '../stickers/repositories/stickers.repository';
import { WalletEntity } from '../wallet/entities/wallet.entity';
import { WALLET_REPOSITORY } from '../wallet/interfaces/wallet-repository.interface';
import { WalletRepository } from '../wallet/repositories/wallet.repository';
import { BLOCKCHAIN_SERVICE } from './interfaces/blockchain-service.interface';
import { StellarFriendbotProvider } from './providers/stellar-friendbot.provider';
import { StellarNetworkProvider } from './providers/stellar-network.provider';
import { StellarBlockchainService } from './services/stellar-blockchain.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([StickerEntity, WalletEntity, PlayerEntity]),
    CryptoModule,
  ],
  providers: [
    StellarNetworkProvider,
    StellarFriendbotProvider,
    { provide: STICKERS_REPOSITORY, useClass: StickersRepository },
    { provide: WALLET_REPOSITORY, useClass: WalletRepository },
    { provide: PLAYERS_REPOSITORY, useClass: PlayersRepository },
    { provide: BLOCKCHAIN_SERVICE, useClass: StellarBlockchainService },
  ],
  exports: [BLOCKCHAIN_SERVICE],
})
export class BlockchainModule {}
