import { WalletResponseDto } from '../dtos/wallet-response.dto';
import { WalletEntity } from '../entities/wallet.entity';

export class WalletMapper {
  static toDto(entity: WalletEntity): WalletResponseDto {
    return {
      id: entity.id,
      userId: entity.userId,
      publicKey: entity.publicKey,
      walletType: entity.walletType,
      provider: entity.provider,
      contractAddress: entity.contractAddress,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
