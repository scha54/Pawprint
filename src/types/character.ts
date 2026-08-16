export type RarityType = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface DogStats {
  hp: number;      // 10-100
  attack: number;  // 10-100
  defense: number; // 10-100
  speed: number;   // 10-100
}

export interface DogAbility {
  name: string;
  description: string;
  type: 'passive' | 'active' | 'ultimate';
}

export interface DogCharacter {
  id: string;
  name: string;
  breed: string;
  rarity: RarityType;
  class: string; // e.g. "Chaos Ranger", "Bark Mage", "Treat Paladin", "Nap Rogue"
  stats: DogStats;
  abilities: DogAbility[];
  weakness: string;
  backstory: string;
  imageUrl: string; // Base64 compressed image
  createdAt: string;
}
