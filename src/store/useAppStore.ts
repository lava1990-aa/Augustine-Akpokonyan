/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { create } from 'zustand';
import { CharacterIdentity, GenerationTier, GenerationState } from '../types';

interface AppState {
  characters: CharacterIdentity[];
  activeCharacterId: string | null;
  generationState: GenerationState;
  
  // Actions
  addCharacter: (name: string, description: string) => void;
  updateCharacterAsset: (id: string, tier: GenerationTier | 'styleRef', asset: string) => void;
  setActiveCharacter: (id: string | null) => void;
  setGenerationState: (state: Partial<GenerationState>) => void;
  deleteCharacter: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  characters: [],
  activeCharacterId: null,
  generationState: {
    isGenerating: false,
    currentTier: null,
    error: null,
  },

  addCharacter: (name, description) => set((state) => {
    const newChar: CharacterIdentity = {
      id: crypto.randomUUID(),
      name,
      description,
      visualSpecs: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return { 
      characters: [...state.characters, newChar],
      activeCharacterId: newChar.id
    };
  }),

  updateCharacterAsset: (id, key, asset) => set((state) => ({
    characters: state.characters.map((char) => 
      char.id === id 
        ? { 
            ...char, 
            visualSpecs: { ...char.visualSpecs, [key]: asset },
            updatedAt: Date.now() 
          } 
        : char
    )
  })),

  setActiveCharacter: (id) => set({ activeCharacterId: id }),

  setGenerationState: (newState) => set((state) => ({
    generationState: { ...state.generationState, ...newState }
  })),

  deleteCharacter: (id) => set((state) => ({
    characters: state.characters.filter((c) => c.id !== id),
    activeCharacterId: state.activeCharacterId === id ? null : state.activeCharacterId
  })),
}));
