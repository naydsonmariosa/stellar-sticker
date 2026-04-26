import { UserResponseDto } from '../dtos/user-response.dto';
import { UserEntity } from '../entities/user.entity';

export class UserMapper {
  static toDto(entity: UserEntity): UserResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      email: entity.email,
      walletPublicKey: entity.walletPublicKey,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
