import { Rarity } from './rarity.model';

export interface Player {
  id: string;
  name: string;
  team: string;
  imageUrl: string;
  rarity: Rarity;
  createdAt?: string;
  updatedAt?: string;
}
