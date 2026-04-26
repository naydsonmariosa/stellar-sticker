import { ConnectExternalWalletDto } from '../dtos/connect-external-wallet.dto';
import { CreateWalletDto } from '../dtos/create-wallet.dto';
import { UpdateWalletDto } from '../dtos/update-wallet.dto';
import { WalletResponseDto } from '../dtos/wallet-response.dto';
import { WalletEntity } from '../entities/wallet.entity';

export const WALLET_SERVICE = Symbol('WALLET_SERVICE');

export interface GeneratedWallet {
  publicKey: string;
  secretKey: string;
}

export interface IWalletService {
  generateWallet(): GeneratedWallet;
  create(dto: CreateWalletDto): Promise<WalletResponseDto>;
  connectExternalWallet(
    dto: ConnectExternalWalletDto,
  ): Promise<WalletResponseDto>;
  createForUser(userId: string, wallet: GeneratedWallet): Promise<WalletEntity>;
  findAll(): Promise<WalletResponseDto[]>;
  findById(id: string): Promise<WalletResponseDto>;
  findByUserId(userId: string): Promise<WalletResponseDto>;
  update(id: string, dto: UpdateWalletDto): Promise<WalletResponseDto>;
  delete(id: string): Promise<void>;
}
