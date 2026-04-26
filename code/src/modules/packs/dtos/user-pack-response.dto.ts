import { UserPackStatus } from '../entities/user-pack.entity';
import { PackResponseDto } from './pack-response.dto';

export class UserPackResponseDto {
  id: string;
  userId: string;
  packId: string;
  pack: PackResponseDto;
  status: UserPackStatus;
  openedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
