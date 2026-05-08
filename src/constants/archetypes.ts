/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export interface Archetype {
  id: string;
  name: string;
  description: string;
  visualSpecs: {
    base: string; // Base prompt additions
  };
}

export const ARCHETYPES: Archetype[] = [
  {
    id: 'cyberpunk-hacker',
    name: 'Cyberpunk Hacker',
    description: 'Neon-lit specialist with obsidian neural implants, holographic overlays, and tech-wear aesthetics. High-contrast urban lighting.',
    visualSpecs: {
      base: 'Cyberpunk aesthetics, neon glow, technical circuitry, street-wear.'
    }
  },
  {
    id: 'fantasy-warrior',
    name: 'Fantasy Warrior',
    description: 'Battle-hardened veteran in ornate plate armor. Heavy weathering on the leather, runes on the blade, and epic orchestral lighting.',
    visualSpecs: {
      base: 'High fantasy, plate mail, epic scale, medieval weaponry.'
    }
  },
  {
    id: 'noir-detective',
    name: 'Noir Detective',
    description: 'Classic 40s silhouette. Trench coat, fedora, deep shadows (chiaroscuro), and gritty halftone textures. Rain-slicked surfaces.',
    visualSpecs: {
      base: 'Film noir, 1940s, rain, hard shadows, high contrast.'
    }
  },
  {
    id: 'intergalactic-pilot',
    name: 'Intergalactic Pilot',
    description: 'Sleek aerodynamic flight suit with glowing life-support indicators. Retro-futuristic helmet and cosmic nebula background reflections.',
    visualSpecs: {
      base: 'Space opera, sleek textures, cockpit lighting, futuristic suit.'
    }
  }
];
