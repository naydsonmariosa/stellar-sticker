import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ENCRYPTION_SERVICE,
  IEncryptionService,
} from '../../../shared/crypto/interfaces/encryption-service.interface';
import { AlbumEntity } from '../../album/entities/album.entity';
import {
  IWalletService,
  WALLET_SERVICE,
} from '../../wallet/interfaces/wallet-service.interface';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { UserResponseDto } from '../dtos/user-response.dto';
import {
  IUsersRepository,
  USERS_REPOSITORY,
} from '../interfaces/users-repository.interface';
import { IUsersService } from '../interfaces/users-service.interface';
import { UserMapper } from '../mappers/user.mapper';

@Injectable()
export class UsersService implements IUsersService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
    @Inject(WALLET_SERVICE)
    private readonly walletService: IWalletService,
    @Inject(ENCRYPTION_SERVICE)
    private readonly encryptionService: IEncryptionService,
    @InjectRepository(AlbumEntity)
    private readonly albumRepository: Repository<AlbumEntity>,
  ) {}

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.usersRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    const generatedWallet = this.walletService.generateWallet();
    const user = await this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      walletPublicKey: generatedWallet.publicKey,
      walletSecretKey: this.encryptionService.encrypt(
        generatedWallet.secretKey,
      ),
    });
    await this.walletService.createForUser(user.id, generatedWallet);
    await this.albumRepository.save(
      this.albumRepository.create({ userId: user.id }),
    );

    return UserMapper.toDto(user);
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findAll();
    return users.map(UserMapper.toDto);
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return UserMapper.toDto(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.email && dto.email !== user.email) {
      const existingUser = await this.usersRepository.findByEmail(dto.email);
      if (existingUser) {
        throw new ConflictException('Email already in use');
      }
    }

    const updatedUser = await this.usersRepository.update(id, dto);
    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }
    return UserMapper.toDto(updatedUser);
  }

  async delete(id: string): Promise<void> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.usersRepository.delete(id);
  }
}
