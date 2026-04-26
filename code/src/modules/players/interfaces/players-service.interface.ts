import { CreatePlayerDto } from '../dtos/create-player.dto';
import { PlayerResponseDto } from '../dtos/player-response.dto';
import { UpdatePlayerDto } from '../dtos/update-player.dto';

export const PLAYERS_SERVICE = Symbol('PLAYERS_SERVICE');

export interface IPlayersService {
  create(dto: CreatePlayerDto): Promise<PlayerResponseDto>;
  findAll(): Promise<PlayerResponseDto[]>;
  findById(id: string): Promise<PlayerResponseDto>;
  update(id: string, dto: UpdatePlayerDto): Promise<PlayerResponseDto>;
  delete(id: string): Promise<void>;
}
