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
  addCharacter: (name: string, description: string, archetypeId?: string) => void;
  updateCharacterAsset: (id: string, key: keyof CharacterIdentity['visualSpecs'], asset: string) => void;
  undoAsset: (id: string, tier: GenerationTier) => void;
  updateLayer: (id: string, layer: keyof CharacterIdentity['layers'], updates: Partial<{ visible: boolean; opacity: number }>) => void;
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

  addCharacter: (name, description, archetypeId) => set((state) => {
    const newChar: CharacterIdentity = {
      id: crypto.randomUUID(),
      name,
      description,
      archetypeId,
      visualSpecs: {},
      history: { sketch: [], shading: [], polish: [] },
      layers: {
        inks: { visible: true, opacity: 1 },
        flats: { visible: true, opacity: 1 },
        shadows: { visible: true, opacity: 1 },
        highlights: { visible: true, opacity: 1 },
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return { 
      characters: [...state.characters, newChar],
      activeCharacterId: newChar.id
    };
  }),

  updateCharacterAsset: (id, key, asset) => set((state) => ({
    characters: state.characters.map((char) => {
      if (char.id !== id) return char;
      const newSpecs = { ...char.visualSpecs, [key]: asset };
      const newHistory = { ...char.history };
      if (key !== 'styleRef') {
        newHistory[key as GenerationTier] = [...newHistory[key as GenerationTier], asset];
      }
      return { 
        ...char, 
        visualSpecs: newSpecs,
        history: newHistory,
        updatedAt: Date.now() 
      };
    })
  })),

  undoAsset: (id, tier) => set((state) => ({
    characters: state.characters.map((char) => {
      if (char.id !== id) return char;
      const history = char.history[tier];
      if (history.length <= 1) {
        // Just clear it if there's only one (or zero) entries
        const newHistory = { ...char.history, [tier]: [] };
        const newSpecs = { ...char.visualSpecs };
        delete (newSpecs as any)[tier];
        return { ...char, visualSpecs: newSpecs, history: newHistory };
      }
      const newHistoryEntries = history.slice(0, -1);
      const prevAsset = newHistoryEntries[newHistoryEntries.length - 1];
      return {
        ...char,
        visualSpecs: { ...char.visualSpecs, [tier]: prevAsset },
        history: { ...char.history, [tier]: newHistoryEntries },
        updatedAt: Date.now()
      };
    })
  })),

  updateLayer: (id, layer, updates) => set((state) => ({
    characters: state.characters.map((char) => 
      char.id === id 
        ? { ...char, layers: { ...char.layers, [layer]: { ...char.layers[layer], ...updates } } }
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
