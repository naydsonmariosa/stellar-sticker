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
import { CreatePackDto } from '../dtos/create-pack.dto';
import { OpenPackDto } from '../dtos/open-pack.dto';
import { OpenPackResponseDto } from '../dtos/open-pack-response.dto';
import { PackResponseDto } from '../dtos/pack-response.dto';
import { UpdatePackDto } from '../dtos/update-pack.dto';
import { UserPackResponseDto } from '../dtos/user-pack-response.dto';
import {
  IPacksService,
  PACKS_SERVICE,
} from '../interfaces/packs-service.interface';

@Controller('packs')
export class PacksController {
  constructor(
    @Inject(PACKS_SERVICE)
    private readonly packsService: IPacksService,
  ) {}

  @Post()
  create(@Body() dto: CreatePackDto): Promise<PackResponseDto> {
    return this.packsService.create(dto);
  }

  @Get()
  findAll(): Promise<PackResponseDto[]> {
    return this.packsService.findAll();
  }

  @Get('users/:userId')
  findUserPacks(
    @Param('userId') userId: string,
  ): Promise<UserPackResponseDto[]> {
    return this.packsService.findUserPacks(userId);
  }

  @Post('owned/:id/open')
  openUserPack(
    @Param('id') id: string,
    @Body() dto: OpenPackDto,
  ): Promise<OpenPackResponseDto> {
    return this.packsService.openUserPack(id, dto);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<PackResponseDto> {
    return this.packsService.findById(id);
  }

  @Post(':id/open')
  openPack(
    @Param('id') id: string,
    @Body() dto: OpenPackDto,
  ): Promise<OpenPackResponseDto> {
    return this.packsService.openPack(id, dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePackDto,
  ): Promise<PackResponseDto> {
    return this.packsService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.packsService.delete(id);
  }
}
