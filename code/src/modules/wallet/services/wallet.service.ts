import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Keypair } from 'stellar-sdk';
import { Repository } from 'typeorm';
import {
  ENCRYPTION_SERVICE,
  IEncryptionService,
} from '../../../shared/crypto/interfaces/encryption-service.interface';
import { UserEntity } from '../../users/entities/user.entity';
import { ConnectExternalWalletDto } from '../dtos/connect-external-wallet.dto';
import { CreateWalletDto } from '../dtos/create-wallet.dto';
import { UpdateWalletDto } from '../dtos/update-wallet.dto';
import { WalletResponseDto } from '../dtos/wallet-response.dto';
import { WalletEntity, WalletType } from '../entities/wallet.entity';
import {
  IWalletRepository,
  WALLET_REPOSITORY,
} from '../interfaces/wallet-repository.interface';
import {
  GeneratedWallet,
  IWalletService,
} from '../interfaces/wallet-service.interface';
import { WalletMapper } from '../mappers/wallet.mapper';

@Injectable()
export class WalletService implements IWalletService {
  constructor(
    @Inject(WALLET_REPOSITORY)
    private readonly walletRepository: IWalletRepository,
    @Inject(ENCRYPTION_SERVICE)
    private readonly encryptionService: IEncryptionService,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  generateWallet(): GeneratedWallet {
    const keypair = Keypair.random();

    return {
      publicKey: keypair.publicKey(),
      secretKey: keypair.secret(),
    };
  }

  async create(dto: CreateWalletDto): Promise<WalletResponseDto> {
    const wallet = await this.walletRepository.create({
      userId: dto.userId,
      publicKey: dto.publicKey,
      secretKey: this.encryptionService.encrypt(dto.secretKey),
      walletType: WalletType.CUSTODIAL,
      provider: null,
      contractAddress: null,
    });
    return WalletMapper.toDto(wallet);
  }

  async connectExternalWallet(
    dto: ConnectExternalWalletDto,
  ): Promise<WalletResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: dto.userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const walletType =
      dto.provider === 'passkey'
        ? WalletType.PASSKEY_SMART_WALLET
        : WalletType.EXTERNAL;
    const existingWallet = await this.walletRepository.findByUserId(dto.userId);
    const walletPayload: Partial<WalletEntity> = {
      userId: dto.userId,
      publicKey: dto.publicKey,
      secretKey: null,
      walletType,
      provider: dto.provider,
      contractAddress: dto.contractAddress ?? null,
    };

    const wallet = existingWallet
      ? await this.walletRepository.update(existingWallet.id, walletPayload)
      : await this.walletRepository.create(walletPayload);

    await this.userRepository.update(dto.userId, {
      walletPublicKey: dto.publicKey,
      walletSecretKey: null,
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    return WalletMapper.toDto(wallet);
  }

  async createForUser(
    userId: string,
    wallet: GeneratedWallet,
  ): Promise<WalletEntity> {
    return this.walletRepository.create({
      userId,
      publicKey: wallet.publicKey,
      secretKey: this.encryptionService.encrypt(wallet.secretKey),
      walletType: WalletType.CUSTODIAL,
      provider: null,
      contractAddress: null,
    });
  }

  async findAll(): Promise<WalletResponseDto[]> {
    const wallets = await this.walletRepository.findAll();
    return wallets.map(WalletMapper.toDto);
  }

  async findById(id: string): Promise<WalletResponseDto> {
    const wallet = await this.walletRepository.findById(id);
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    return WalletMapper.toDto(wallet);
  }

  async findByUserId(userId: string): Promise<WalletResponseDto> {
    const wallet = await this.walletRepository.findByUserId(userId);
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    return WalletMapper.toDto(wallet);
  }

  async update(id: string, dto: UpdateWalletDto): Promise<WalletResponseDto> {
    const wallet = await this.walletRepository.update(id, {
      publicKey: dto.publicKey,
      secretKey: dto.secretKey
        ? this.encryptionService.encrypt(dto.secretKey)
        : undefined,
      walletType: dto.walletType,
      provider: dto.provider,
      contractAddress: dto.contractAddress,
    });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    return WalletMapper.toDto(wallet);
  }

  async delete(id: string): Promise<void> {
    const wallet = await this.walletRepository.findById(id);
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    await this.walletRepository.delete(id);
  }
}
