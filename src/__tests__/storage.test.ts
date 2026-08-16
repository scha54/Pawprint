import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getSavedCharacters, saveCharacter, deleteCharacter } from '../utils/storage';
import type { DogCharacter } from '../types/character';

describe('LocalStorage Storage Utilities', () => {
  const mockDog: DogCharacter = {
    id: 'test_dog_123',
    name: 'Rex the Protector',
    breed: 'German Shepherd',
    rarity: 'rare',
    class: 'Treat Paladin',
    stats: { hp: 70, attack: 65, defense: 80, speed: 50 },
    abilities: [],
    weakness: 'Squirrels',
    backstory: 'Guards the perimeter.',
    imageUrl: 'mock_img',
    createdAt: new Date().toISOString(),
  };

  beforeEach(() => {
    // Clear mock storage
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(),
      clear: vi.fn(),
    });
  });

  it('should save a character to local storage', () => {
    const setItemSpy = vi.spyOn(localStorage, 'setItem');
    const getItemSpy = vi.spyOn(localStorage, 'getItem').mockReturnValue(null);

    saveCharacter(mockDog);

    expect(getItemSpy).toHaveBeenCalled();
    expect(setItemSpy).toHaveBeenCalledWith(
      'pawprint_characters',
      expect.stringContaining('Rex the Protector')
    );
  });

  it('should fetch saved characters', () => {
    vi.spyOn(localStorage, 'getItem').mockReturnValue(JSON.stringify([mockDog]));

    const list = getSavedCharacters();
    expect(list.length).toBe(1);
    expect(list[0].name).toBe('Rex the Protector');
  });

  it('should delete a character', () => {
    vi.spyOn(localStorage, 'getItem').mockReturnValue(JSON.stringify([mockDog]));
    const setItemSpy = vi.spyOn(localStorage, 'setItem');

    deleteCharacter('test_dog_123');

    expect(setItemSpy).toHaveBeenCalledWith('pawprint_characters', '[]');
  });
});
