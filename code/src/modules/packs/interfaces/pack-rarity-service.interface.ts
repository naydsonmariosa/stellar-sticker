import { PlayerRarity } from '../../players/entities/player.entity';

export const PACK_RARITY_SERVICE = Symbol('PACK_RARITY_SERVICE');

export interface IPackRarityService {
  resolveRarity(): PlayerRarity;
}
