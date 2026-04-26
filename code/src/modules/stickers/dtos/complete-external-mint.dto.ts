import { IsNotEmpty, IsString } from 'class-validator';

export class CompleteExternalMintDto {
  @IsString()
  @IsNotEmpty()
  signedTrustlineXdr: string;
}
