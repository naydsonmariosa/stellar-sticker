import { WalletType } from '../entities/wallet.entity';

export class WalletResponseDto {
  id: string;
  userId: string;
  publicKey: string;
  walletType: WalletType;
  provider: string | null;
  contractAddress: string | null;
  createdAt: Date;
  updatedAt: Date;
}
