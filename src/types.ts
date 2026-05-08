/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export enum GenerationTier {
  SKETCH = 'sketch',
  SHADING = 'shading',
  POLISH = 'polish'
}

export interface CharacterIdentity {
  id: string;
  name: string;
  description: string;
  archetypeId?: string;
  visualSpecs: {
    base?: string; // base64 or URL
    sketch?: string;
    shading?: string;
    polish?: string;
    styleRef?: string; // style/color reference image
  };
  history: {
    sketch: string[];
    shading: string[];
    polish: string[];
  };
  layers: {
    inks: { visible: boolean; opacity: number };
    flats: { visible: boolean; opacity: number };
    shadows: { visible: boolean; opacity: number };
    highlights: { visible: boolean; opacity: number };
  };
  createdAt: number;
  updatedAt: number;
}

export interface GenerationState {
  isGenerating: boolean;
  currentTier: GenerationTier | null;
  error: string | null;
}
