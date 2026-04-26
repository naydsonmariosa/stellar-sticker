import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import {
  IPlayersRepository,
  PLAYERS_REPOSITORY,
} from '../../players/interfaces/players-repository.interface';
import { StickerResponseDto } from '../../stickers/dtos/sticker-response.dto';
import { StickerStatus } from '../../stickers/entities/sticker.entity';
import {
  IStickersRepository,
  STICKERS_REPOSITORY,
} from '../../stickers/interfaces/stickers-repository.interface';
import { StickerMapper } from '../../stickers/mappers/sticker.mapper';
import {
  IUsersRepository,
  USERS_REPOSITORY,
} from '../../users/interfaces/users-repository.interface';
import { CreatePackDto } from '../dtos/create-pack.dto';
import { OpenPackDto } from '../dtos/open-pack.dto';
import { OpenPackResponseDto } from '../dtos/open-pack-response.dto';
import { PackResponseDto } from '../dtos/pack-response.dto';
import { UpdatePackDto } from '../dtos/update-pack.dto';
import { UserPackResponseDto } from '../dtos/user-pack-response.dto';
import { PackEntity } from '../entities/pack.entity';
import { UserPackEntity, UserPackStatus } from '../entities/user-pack.entity';
import {
  IPackRarityService,
  PACK_RARITY_SERVICE,
} from '../interfaces/pack-rarity-service.interface';
import {
  IPacksRepository,
  PACKS_REPOSITORY,
} from '../interfaces/packs-repository.interface';
import { IPacksService } from '../interfaces/packs-service.interface';
import {
  IUserPacksRepository,
  USER_PACKS_REPOSITORY,
} from '../interfaces/user-packs-repository.interface';
import { PackMapper } from '../mappers/pack.mapper';
import { UserPackMapper } from '../mappers/user-pack.mapper';

@Injectable()
export class PacksService implements IPacksService {
  constructor(
    @Inject(PACKS_REPOSITORY)
    private readonly packsRepository: IPacksRepository,
    @Inject(USER_PACKS_REPOSITORY)
    private readonly userPacksRepository: IUserPacksRepository,
    @Inject(PLAYERS_REPOSITORY)
    private readonly playersRepository: IPlayersRepository,
    @Inject(STICKERS_REPOSITORY)
    private readonly stickersRepository: IStickersRepository,
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
    @Inject(PACK_RARITY_SERVICE)
    private readonly packRarityService: IPackRarityService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreatePackDto): Promise<PackResponseDto> {
    const pack = await this.packsRepository.create(dto);
    return PackMapper.toDto(pack);
  }

  async findAll(): Promise<PackResponseDto[]> {
    const packs = await this.packsRepository.findAll();
    return packs.map(PackMapper.toDto);
  }

  async findById(id: string): Promise<PackResponseDto> {
    const pack = await this.packsRepository.findById(id);
    if (!pack) {
      throw new NotFoundException('Pack not found');
    }
    return PackMapper.toDto(pack);
  }

  async findUserPacks(userId: string): Promise<UserPackResponseDto[]> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userPacks = await this.userPacksRepository.findByUserId(userId);
    return userPacks.map(UserPackMapper.toDto);
  }

  async openPack(id: string, dto: OpenPackDto): Promise<OpenPackResponseDto> {
    const pack = await this.packsRepository.findById(id);
    if (!pack) {
      throw new NotFoundException('Pack not found');
    }

    const user = await this.usersRepository.findById(dto.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.dataSource.transaction(async (manager) => {
      const userPack = await manager.getRepository(UserPackEntity).findOne({
        where: {
          packId: id,
          userId: dto.userId,
          status: UserPackStatus.UNOPENED,
        },
        order: { createdAt: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });

      if (!userPack) {
        throw new ConflictException('No unopened pack found for this user');
      }

      return this.openUserPackInTransaction(userPack, dto.userId, manager);
    });
  }

  async openUserPack(
    id: string,
    dto: OpenPackDto,
  ): Promise<OpenPackResponseDto> {
    const user = await this.usersRepository.findById(dto.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.dataSource.transaction(async (manager) => {
      const userPack = await manager.getRepository(UserPackEntity).findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!userPack) {
        throw new NotFoundException('User pack not found');
      }

      return this.openUserPackInTransaction(userPack, dto.userId, manager);
    });
  }

  private async openUserPackInTransaction(
    userPack: UserPackEntity,
    userId: string,
    manager: EntityManager,
  ): Promise<OpenPackResponseDto> {
    if (userPack.userId !== userId) {
      throw new NotFoundException('User pack not found');
    }

    if (userPack.status === UserPackStatus.OPENED) {
      throw new ConflictException('Pack already opened');
    }

    const pack = await manager.getRepository(PackEntity).findOne({
      where: { id: userPack.packId },
    });
    if (!pack) {
      throw new NotFoundException('Pack not found');
    }
    userPack.pack = pack;

    const createdStickers: StickerResponseDto[] = [];

    for (let index = 0; index < pack.stickerCount; index += 1) {
      const rarity = this.packRarityService.resolveRarity();
      const player = await this.playersRepository.findRandomByRarity(
        rarity,
        manager,
      );
      if (!player) {
        throw new NotFoundException(`No player found for rarity ${rarity}`);
      }

      const sticker = await this.stickersRepository.create(
        {
          playerId: player.id,
          ownerId: userId,
          tokenId: null,
          isMinted: false,
          isInAlbum: false,
          status: StickerStatus.OWNED,
        },
        manager,
      );
      createdStickers.push(StickerMapper.toDto(sticker));
    }

    const openedUserPack = await this.userPacksRepository.update(
      userPack.id,
      {
        status: UserPackStatus.OPENED,
        openedAt: new Date(),
      },
      manager,
    );

    if (!openedUserPack) {
      throw new NotFoundException('User pack not found');
    }

    return {
      pack: PackMapper.toDto(openedUserPack.pack),
      userPack: UserPackMapper.toDto(openedUserPack),
      stickers: createdStickers,
    };
  }

  async update(id: string, dto: UpdatePackDto): Promise<PackResponseDto> {
    const pack = await this.packsRepository.update(id, dto);
    if (!pack) {
      throw new NotFoundException('Pack not found');
    }
    return PackMapper.toDto(pack);
  }

  async delete(id: string): Promise<void> {
    const pack = await this.packsRepository.findById(id);
    if (!pack) {
      throw new NotFoundException('Pack not found');
    }
    await this.packsRepository.delete(id);
  }
}
