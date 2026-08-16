import type { DogCharacter } from '../types/character';

const STORAGE_KEY = 'pawprint_characters';
const THEME_KEY = 'pawprint_theme';

export const getSavedCharacters = (): DogCharacter[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading characters from local storage:', error);
    return [];
  }
};

export const saveCharacter = (character: DogCharacter): void => {
  try {
    const characters = getSavedCharacters();
    // Prevent duplicate entries
    const filtered = characters.filter((c) => c.id !== character.id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([character, ...filtered]));
  } catch (error) {
    console.error('Error saving character to local storage:', error);
  }
};

export const deleteCharacter = (id: string): void => {
  try {
    const characters = getSavedCharacters();
    const filtered = characters.filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting character from local storage:', error);
  }
};

export const getSavedTheme = (): 'light' | 'dark' => {
  try {
    const theme = localStorage.getItem(THEME_KEY);
    return theme === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

export const saveTheme = (theme: 'light' | 'dark'): void => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error('Error saving theme to local storage:', error);
  }
};
