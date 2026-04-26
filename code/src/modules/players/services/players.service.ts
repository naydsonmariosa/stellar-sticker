import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePlayerDto } from '../dtos/create-player.dto';
import { PlayerResponseDto } from '../dtos/player-response.dto';
import { UpdatePlayerDto } from '../dtos/update-player.dto';
import {
  IPlayersRepository,
  PLAYERS_REPOSITORY,
} from '../interfaces/players-repository.interface';
import { IPlayersService } from '../interfaces/players-service.interface';
import { PlayerMapper } from '../mappers/player.mapper';

@Injectable()
export class PlayersService implements IPlayersService {
  constructor(
    @Inject(PLAYERS_REPOSITORY)
    private readonly playersRepository: IPlayersRepository,
  ) {}

  async create(dto: CreatePlayerDto): Promise<PlayerResponseDto> {
    const player = await this.playersRepository.create(dto);
    return PlayerMapper.toDto(player);
  }

  async findAll(): Promise<PlayerResponseDto[]> {
    const players = await this.playersRepository.findAll();
    return players.map(PlayerMapper.toDto);
  }

  async findById(id: string): Promise<PlayerResponseDto> {
    const player = await this.playersRepository.findById(id);
    if (!player) {
      throw new NotFoundException('Player not found');
    }
    return PlayerMapper.toDto(player);
  }

  async update(id: string, dto: UpdatePlayerDto): Promise<PlayerResponseDto> {
    const player = await this.playersRepository.update(id, dto);
    if (!player) {
      throw new NotFoundException('Player not found');
    }
    return PlayerMapper.toDto(player);
  }

  async delete(id: string): Promise<void> {
    const player = await this.playersRepository.findById(id);
    if (!player) {
      throw new NotFoundException('Player not found');
    }
    await this.playersRepository.delete(id);
  }
}
