import {
  IsInt,
  IsNotEmpty,
  IsNumberString,
  IsString,
  Min,
} from 'class-validator';

export class CreatePackDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumberString()
  price: string;

  @IsInt()
  @Min(1)
  stickerCount: number;
}
