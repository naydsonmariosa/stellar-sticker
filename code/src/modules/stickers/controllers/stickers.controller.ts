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
import { CompleteExternalMintDto } from '../dtos/complete-external-mint.dto';
import { CreateStickerDto } from '../dtos/create-sticker.dto';
import { PrepareExternalMintResponseDto } from '../dtos/prepare-external-mint-response.dto';
import { StickerResponseDto } from '../dtos/sticker-response.dto';
import { UpdateStickerDto } from '../dtos/update-sticker.dto';
import {
  IStickersService,
  STICKERS_SERVICE,
} from '../interfaces/stickers-service.interface';

@Controller('stickers')
export class StickersController {
  constructor(
    @Inject(STICKERS_SERVICE)
    private readonly stickersService: IStickersService,
  ) {}

  @Post()
  create(@Body() dto: CreateStickerDto): Promise<StickerResponseDto> {
    return this.stickersService.create(dto);
  }

  @Get()
  findAll(): Promise<StickerResponseDto[]> {
    return this.stickersService.findAll();
  }

  @Get('owner/:ownerId')
  findByOwnerId(
    @Param('ownerId') ownerId: string,
  ): Promise<StickerResponseDto[]> {
    return this.stickersService.findByOwnerId(ownerId);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<StickerResponseDto> {
    return this.stickersService.findById(id);
  }

  @Post(':id/mint')
  mint(@Param('id') id: string): Promise<StickerResponseDto> {
    return this.stickersService.mint(id);
  }

  @Post(':id/mint/external/prepare')
  prepareExternalMint(
    @Param('id') id: string,
  ): Promise<PrepareExternalMintResponseDto> {
    return this.stickersService.prepareExternalMint(id);
  }

  @Post(':id/mint/external/complete')
  completeExternalMint(
    @Param('id') id: string,
    @Body() dto: CompleteExternalMintDto,
  ): Promise<StickerResponseDto> {
    return this.stickersService.completeExternalMint(id, dto);
  }

  @Post(':id/mint/cancel')
  cancelMint(@Param('id') id: string): Promise<void> {
    return this.stickersService.cancelMint(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStickerDto,
  ): Promise<StickerResponseDto> {
    return this.stickersService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.stickersService.delete(id);
  }
}
