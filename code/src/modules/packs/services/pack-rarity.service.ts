import { Injectable } from '@nestjs/common';
import { randomInt } from 'crypto';
import { PlayerRarity } from '../../players/entities/player.entity';
import { IPackRarityService } from '../interfaces/pack-rarity-service.interface';

@Injectable()
export class PackRarityService implements IPackRarityService {
  resolveRarity(): PlayerRarity {
    const chance = randomInt(1, 101);

    if (chance <= 70) {
      return PlayerRarity.COMMON;
    }

    if (chance <= 90) {
      return PlayerRarity.RARE;
    }

    return PlayerRarity.EPIC;
  }
}
