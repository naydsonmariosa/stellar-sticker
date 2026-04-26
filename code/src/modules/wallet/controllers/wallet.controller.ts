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
import { ConnectExternalWalletDto } from '../dtos/connect-external-wallet.dto';
import { CreateWalletDto } from '../dtos/create-wallet.dto';
import { UpdateWalletDto } from '../dtos/update-wallet.dto';
import { WalletResponseDto } from '../dtos/wallet-response.dto';
import {
  IWalletService,
  WALLET_SERVICE,
} from '../interfaces/wallet-service.interface';

@Controller('wallets')
export class WalletController {
  constructor(
    @Inject(WALLET_SERVICE)
    private readonly walletService: IWalletService,
  ) {}

  @Post()
  create(@Body() dto: CreateWalletDto): Promise<WalletResponseDto> {
    return this.walletService.create(dto);
  }

  @Post('connect-external')
  connectExternalWallet(
    @Body() dto: ConnectExternalWalletDto,
  ): Promise<WalletResponseDto> {
    return this.walletService.connectExternalWallet(dto);
  }

  @Get()
  findAll(): Promise<WalletResponseDto[]> {
    return this.walletService.findAll();
  }

  @Get('by-user/:userId')
  findByUserId(@Param('userId') userId: string): Promise<WalletResponseDto> {
    return this.walletService.findByUserId(userId);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<WalletResponseDto> {
    return this.walletService.findById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateWalletDto,
  ): Promise<WalletResponseDto> {
    return this.walletService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.walletService.delete(id);
  }
}
