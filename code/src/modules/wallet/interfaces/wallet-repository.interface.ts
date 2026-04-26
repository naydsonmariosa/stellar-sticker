import { WalletEntity } from '../entities/wallet.entity';

export const WALLET_REPOSITORY = Symbol('WALLET_REPOSITORY');

export interface IWalletRepository {
  create(wallet: Partial<WalletEntity>): Promise<WalletEntity>;
  findAll(): Promise<WalletEntity[]>;
  findById(id: string): Promise<WalletEntity | null>;
  findByUserId(userId: string): Promise<WalletEntity | null>;
  findByPublicKey(publicKey: string): Promise<WalletEntity | null>;
  update(
    id: string,
    wallet: Partial<WalletEntity>,
  ): Promise<WalletEntity | null>;
  delete(id: string): Promise<void>;
}
