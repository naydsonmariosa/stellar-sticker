import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreatePlayerDto } from '../dtos/create-player.dto';
import { PlayerResponseDto } from '../dtos/player-response.dto';
import { UpdatePlayerDto } from '../dtos/update-player.dto';
import {
  IPlayersService,
  PLAYERS_SERVICE,
} from '../interfaces/players-service.interface';

@Controller('players')
export class PlayersController {
  constructor(
    @Inject(PLAYERS_SERVICE)
    private readonly playersService: IPlayersService,
  ) {}

  @Post()
  create(@Body() dto: CreatePlayerDto): Promise<PlayerResponseDto> {
    return this.playersService.create(dto);
  }

  @Get()
  findAll(): Promise<PlayerResponseDto[]> {
    return this.playersService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<PlayerResponseDto> {
    return this.playersService.findById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePlayerDto,
  ): Promise<PlayerResponseDto> {
    return this.playersService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.playersService.delete(id);
  }
}
