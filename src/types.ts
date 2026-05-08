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
  visualSpecs: {
    base?: string; // base64 or URL
    sketch?: string;
    shading?: string;
    polish?: string;
    styleRef?: string; // style/color reference image
  };
  createdAt: number;
  updatedAt: number;
}

export interface GenerationState {
  isGenerating: boolean;
  currentTier: GenerationTier | null;
  error: string | null;
}
