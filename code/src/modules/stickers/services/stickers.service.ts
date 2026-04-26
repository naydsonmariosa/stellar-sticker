import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  IPlayersRepository,
  PLAYERS_REPOSITORY,
} from '../../players/interfaces/players-repository.interface';
import {
  IUsersRepository,
  USERS_REPOSITORY,
} from '../../users/interfaces/users-repository.interface';
import {
  BLOCKCHAIN_SERVICE,
  IBlockchainService,
} from '../../blockchain/interfaces/blockchain-service.interface';
import { CompleteExternalMintDto } from '../dtos/complete-external-mint.dto';
import { CreateStickerDto } from '../dtos/create-sticker.dto';
import { PrepareExternalMintResponseDto } from '../dtos/prepare-external-mint-response.dto';
import { StickerResponseDto } from '../dtos/sticker-response.dto';
import { UpdateStickerDto } from '../dtos/update-sticker.dto';
import {
  StickerEntity,
  StickerMintStatus,
  StickerStatus,
} from '../entities/sticker.entity';
import {
  IStickersRepository,
  STICKERS_REPOSITORY,
} from '../interfaces/stickers-repository.interface';
import { IStickersService } from '../interfaces/stickers-service.interface';
import { StickerMapper } from '../mappers/sticker.mapper';

@Injectable()
export class StickersService implements IStickersService {
  constructor(
    @Inject(STICKERS_REPOSITORY)
    private readonly stickersRepository: IStickersRepository,
    @Inject(PLAYERS_REPOSITORY)
    private readonly playersRepository: IPlayersRepository,
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
    @Inject(BLOCKCHAIN_SERVICE)
    private readonly blockchainService: IBlockchainService,
  ) {}

  async create(dto: CreateStickerDto): Promise<StickerResponseDto> {
    const player = await this.playersRepository.findById(dto.playerId);
    if (!player) {
      throw new NotFoundException('Player not found');
    }

    const owner = await this.usersRepository.findById(dto.ownerId);
    if (!owner) {
      throw new NotFoundException('Owner not found');
    }

    const sticker = await this.stickersRepository.create({
      playerId: dto.playerId,
      ownerId: dto.ownerId,
      tokenId: dto.tokenId ?? null,
      isMinted: Boolean(dto.tokenId),
      isInAlbum: false,
      mintStatus: dto.tokenId
        ? StickerMintStatus.MINTED
        : StickerMintStatus.NOT_MINTED,
      status: StickerStatus.OWNED,
    });

    return StickerMapper.toDto(sticker);
  }

  async findAll(): Promise<StickerResponseDto[]> {
    const stickers = await this.stickersRepository.findAll();
    return stickers.map(StickerMapper.toDto);
  }

  async findById(id: string): Promise<StickerResponseDto> {
    const sticker = await this.stickersRepository.findById(id);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }
    return StickerMapper.toDto(sticker);
  }

  async findByOwnerId(ownerId: string): Promise<StickerResponseDto[]> {
    const stickers = await this.stickersRepository.findByOwnerId(ownerId);
    return stickers.map(StickerMapper.toDto);
  }

  async mint(id: string): Promise<StickerResponseDto> {
    await this.reserveMint(id);

    try {
      const tokenId = await this.blockchainService.mintSticker(id);
      return this.completeMint(id, tokenId);
    } catch (error: unknown) {
      await this.stickersRepository.resetMinting(id);
      throw error;
    }
  }

  async prepareExternalMint(
    id: string,
  ): Promise<PrepareExternalMintResponseDto> {
    await this.reserveMint(id);

    try {
      return this.blockchainService.prepareExternalMint(id);
    } catch (error: unknown) {
      await this.stickersRepository.resetMinting(id);
      throw error;
    }
  }

  async completeExternalMint(
    id: string,
    dto: CompleteExternalMintDto,
  ): Promise<StickerResponseDto> {
    try {
      const tokenId = await this.blockchainService.completeExternalMint(
        id,
        dto.signedTrustlineXdr,
      );
      return this.completeMint(id, tokenId);
    } catch (error: unknown) {
      await this.stickersRepository.resetMinting(id);
      throw error;
    }
  }

  async cancelMint(id: string): Promise<void> {
    await this.stickersRepository.resetMinting(id);
  }

  private async reserveMint(id: string): Promise<void> {
    const sticker = await this.stickersRepository.findById(id);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }

    if (sticker.isMinted || sticker.tokenId) {
      throw new ConflictException('Sticker already minted');
    }

    if (sticker.isInAlbum) {
      throw new ConflictException('Sticker in album cannot be minted');
    }

    if (!(await this.stickersRepository.reserveMinting(sticker.id))) {
      const currentSticker = await this.stickersRepository.findById(sticker.id);
      if (currentSticker?.isMinted || currentSticker?.tokenId) {
        throw new ConflictException('Sticker already minted');
      }

      if (currentSticker?.isInAlbum) {
        throw new ConflictException('Sticker in album cannot be minted');
      }

      throw new ConflictException('Sticker mint is already in progress');
    }
  }

  private async completeMint(
    id: string,
    tokenId: string,
  ): Promise<StickerResponseDto> {
    const updatedSticker = await this.stickersRepository.completeMinting(
      id,
      tokenId,
    );

    if (!updatedSticker) {
      throw new NotFoundException('Sticker not found');
    }

    return StickerMapper.toDto(updatedSticker);
  }

  validateTradable(sticker: StickerEntity): void {
    if (!sticker.isMinted) {
      throw new BadRequestException('Only minted stickers can be traded');
    }

    if (sticker.isInAlbum) {
      throw new ConflictException('Sticker in album cannot be traded');
    }
  }

  async update(id: string, dto: UpdateStickerDto): Promise<StickerResponseDto> {
    const sticker = await this.stickersRepository.findById(id);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }

    if (dto.playerId) {
      const player = await this.playersRepository.findById(dto.playerId);
      if (!player) {
        throw new NotFoundException('Player not found');
      }
    }

    if (dto.ownerId) {
      const owner = await this.usersRepository.findById(dto.ownerId);
      if (!owner) {
        throw new NotFoundException('Owner not found');
      }
    }

    const updatePayload: Partial<StickerEntity> = { ...dto };
    if (dto.tokenId !== undefined) {
      updatePayload.isMinted = Boolean(dto.tokenId);
      updatePayload.mintStatus = dto.tokenId
        ? StickerMintStatus.MINTED
        : StickerMintStatus.NOT_MINTED;
    }

    const updatedSticker = await this.stickersRepository.update(
      id,
      updatePayload,
    );
    if (!updatedSticker) {
      throw new NotFoundException('Sticker not found');
    }
    return StickerMapper.toDto(updatedSticker);
  }

  async delete(id: string): Promise<void> {
    const sticker = await this.stickersRepository.findById(id);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }
    await this.stickersRepository.delete(id);
  }
}
