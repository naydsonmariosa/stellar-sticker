import { CreateStickerDto } from '../dtos/create-sticker.dto';
import { CompleteExternalMintDto } from '../dtos/complete-external-mint.dto';
import { PrepareExternalMintResponseDto } from '../dtos/prepare-external-mint-response.dto';
import { StickerResponseDto } from '../dtos/sticker-response.dto';
import { UpdateStickerDto } from '../dtos/update-sticker.dto';
import { StickerEntity } from '../entities/sticker.entity';

export const STICKERS_SERVICE = Symbol('STICKERS_SERVICE');

export interface IStickersService {
  create(dto: CreateStickerDto): Promise<StickerResponseDto>;
  findAll(): Promise<StickerResponseDto[]>;
  findById(id: string): Promise<StickerResponseDto>;
  findByOwnerId(ownerId: string): Promise<StickerResponseDto[]>;
  mint(id: string): Promise<StickerResponseDto>;
  prepareExternalMint(id: string): Promise<PrepareExternalMintResponseDto>;
  completeExternalMint(
    id: string,
    dto: CompleteExternalMintDto,
  ): Promise<StickerResponseDto>;
  cancelMint(id: string): Promise<void>;
  validateTradable(sticker: StickerEntity): void;
  update(id: string, dto: UpdateStickerDto): Promise<StickerResponseDto>;
  delete(id: string): Promise<void>;
}
