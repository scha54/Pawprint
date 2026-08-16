import { describe, it, expect } from 'vitest';
import { simulateBattle } from '../utils/scoring';
import type { DogCharacter } from '../types/character';

describe('simulateBattle', () => {
  const dogA: DogCharacter = {
    id: 'dog_1',
    name: 'Sir Barkalot',
    breed: 'Labrador',
    rarity: 'rare',
    class: 'Bark Mage',
    stats: { hp: 80, attack: 70, defense: 60, speed: 75 },
    abilities: [
      { name: 'Acoustic Bark', description: 'Sonic wave', type: 'active' },
      { name: 'Siren Howl', description: 'High frequency howl', type: 'ultimate' },
    ],
    weakness: 'Vacuum',
    backstory: 'A legendary mage.',
    imageUrl: 'mock-url',
    createdAt: new Date().toISOString(),
  };

  const dogB: DogCharacter = {
    id: 'dog_2',
    name: 'Luna the Couch Potato',
    breed: 'Pug',
    rarity: 'common',
    class: 'Nap Rogue',
    stats: { hp: 50, attack: 40, defense: 80, speed: 30 },
    abilities: [
      { name: 'Sofa Camouflage', description: 'Blend in', type: 'passive' },
      { name: 'Sudden Zoomies', description: 'Fast sprint', type: 'ultimate' },
    ],
    weakness: 'Bath time',
    backstory: 'A sleepy rogue.',
    imageUrl: 'mock-url',
    createdAt: new Date().toISOString(),
  };

  it('should run a deterministic battle simulation', () => {
    const result = simulateBattle(dogA, dogB);

    expect(result).toHaveProperty('winner');
    expect(result).toHaveProperty('loser');
    expect(result.winnerFinalHp).toBeGreaterThanOrEqual(0);
    expect(result.logs.length).toBeGreaterThan(0);
  });

  it('should resolve the winner based on stats and advantages', () => {
    // dogA has much higher stats overall (hp: 80, attack: 70, speed: 75 vs dogB hp: 50, attack: 40, speed: 30)
    // so dogA should win
    const result = simulateBattle(dogA, dogB);
    expect(result.winner.id).toBe(dogA.id);
    expect(result.loser.id).toBe(dogB.id);
  });
});
