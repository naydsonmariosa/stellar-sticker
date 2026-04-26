import { IsUUID } from 'class-validator';

export class OpenPackDto {
  @IsUUID()
  userId: string;
}
