import { StickerResponseDto } from '../../stickers/dtos/sticker-response.dto';
import { PackResponseDto } from './pack-response.dto';
import { UserPackResponseDto } from './user-pack-response.dto';

export class OpenPackResponseDto {
  pack: PackResponseDto;
  userPack: UserPackResponseDto;
  stickers: StickerResponseDto[];
}
