import { PlayerRarity } from '../../players/entities/player.entity';

export interface StickerNftMetadata {
  name: string;
  team: string;
  rarity: PlayerRarity;
  imageUrl: string;
  displayAssetCode: string;
}
