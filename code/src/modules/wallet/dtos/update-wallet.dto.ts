import { IsEnum, IsOptional, IsString } from 'class-validator';
import { WalletType } from '../entities/wallet.entity';

export class UpdateWalletDto {
  @IsString()
  @IsOptional()
  publicKey?: string;

  @IsString()
  @IsOptional()
  secretKey?: string;

  @IsEnum(WalletType)
  @IsOptional()
  walletType?: WalletType;

  @IsString()
  @IsOptional()
  provider?: string | null;

  @IsString()
  @IsOptional()
  contractAddress?: string | null;
}
