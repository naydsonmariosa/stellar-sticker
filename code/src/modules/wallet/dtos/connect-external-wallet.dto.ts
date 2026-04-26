import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

const externalProviders = [
  'freighter',
  'xbull',
  'walletconnect',
  'passkey',
] as const;

export class ConnectExternalWalletDto {
  @IsUUID()
  userId: string;

  @IsString()
  @IsNotEmpty()
  publicKey: string;

  @IsIn(externalProviders)
  provider: (typeof externalProviders)[number];

  @IsString()
  @IsOptional()
  contractAddress?: string | null;
}
