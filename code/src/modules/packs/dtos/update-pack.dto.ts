import {
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class UpdatePackDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsNumberString()
  @IsOptional()
  price?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  stickerCount?: number;
}
