import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateWalletDto {
  @IsUUID()
  userId: string;

  @IsString()
  @IsNotEmpty()
  publicKey: string;

  @IsString()
  @IsNotEmpty()
  secretKey: string;
}
