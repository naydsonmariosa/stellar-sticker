import { CreatePackDto } from '../dtos/create-pack.dto';
import { OpenPackDto } from '../dtos/open-pack.dto';
import { OpenPackResponseDto } from '../dtos/open-pack-response.dto';
import { PackResponseDto } from '../dtos/pack-response.dto';
import { UpdatePackDto } from '../dtos/update-pack.dto';
import { UserPackResponseDto } from '../dtos/user-pack-response.dto';

export const PACKS_SERVICE = Symbol('PACKS_SERVICE');

export interface IPacksService {
  create(dto: CreatePackDto): Promise<PackResponseDto>;
  findAll(): Promise<PackResponseDto[]>;
  findById(id: string): Promise<PackResponseDto>;
  findUserPacks(userId: string): Promise<UserPackResponseDto[]>;
  openPack(id: string, dto: OpenPackDto): Promise<OpenPackResponseDto>;
  openUserPack(id: string, dto: OpenPackDto): Promise<OpenPackResponseDto>;
  update(id: string, dto: UpdatePackDto): Promise<PackResponseDto>;
  delete(id: string): Promise<void>;
}
