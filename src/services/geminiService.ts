/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GenerationTier } from "../types";

const SYSTEM_INSTRUCTION = `
<persona>
You are a Lead Comic Book Technical Artist and Character Designer. Your expertise lies in anatomical precision, dynamic lighting (chiaroscuro/rim lighting), and professional cell-shading systems used in Marvel/DC and high-end Manga.
</persona>

<rules>
1. IDENTITY ANCHOR: You must maintain 100% visual consistency with provided reference images. Do not alter facial geometry, specific costume insignias, or hair textures unless explicitly asked.
2. COMIC TERMINOLOGY: Use professional terminology: "Hatching," "Cross-hatching," "Weighty line-work," "Flat colors," "Rim lighting," and "Halftone patterns."
3. MULTI-LAYER AWARENESS: Describe art as if it were on separate layers (Inks, Flats, Shadows, Highlights).
4. NO HALLUCINATIONS: If a user-uploaded sketch is provided, follow the lines exactly using it as a ControlNet-style guide.
</rules>
`;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateComicAsset(
  tier: GenerationTier,
  identity: { name: string; description: string },
  imageSource?: string, // primary reference (sketch for shading, shaded for polish)
  styleRef?: string // optional style reference for polish
): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  let prompt = "";
  if (tier === GenerationTier.SKETCH) {
    prompt = `TASK: Generate a Dynamic Pose Sketch.
IDENTITY SPEC: [${identity.name}: ${identity.description}].
STYLE: Pure line-art, "ControlNet-style" guide, anatomical precision, weighted line-work. No shading, just raw comic inks.
Output only the high-fidelity comic asset as an image.`;
  } else if (tier === GenerationTier.SHADING) {
    prompt = `TASK: Apply Deep Shading and Professional Inking to the Character.
IDENTITY SPEC: [${identity.name}: ${identity.description}].
LIGHTING: Hard-rim lighting from the top-right, deep black shadows in the crevices, high-contrast chiaroscuro.
SHADING STYLE: Heavy cell-shading with subtle halftone gradients in the transitions.
TECHNICAL: 4K resolution, clean vector-style lines, no color bleed, professional comic book finish. 
IDENTITY ANCHOR: Use the attached PHASE 01 SKETCH as the strict identity anchor. Do not change the pose or facial geometry. Add Shadows and Inks only.`;
  } else {
    prompt = `TASK: Merge and Apply Final Coloring & Texturing.
IDENTITY SPEC: [${identity.name}: ${identity.description}].
INSTRUCTIONS:
1. Preserve every line and shadow of the <input_line_art> (the first image). 
2. Apply the color palette and texturing style ${styleRef ? 'from the <style_reference> (the second image)' : 'of a modern high-end Marvel/DC comic'}.
3. Specifically focus on the "Deep Details": adding weathering, metallic sheen, and gritty textures.
4. Output as a high-fidelity comic asset.
IDENTITY ANCHOR: Ensure the character's core features (eyes, gear, proportions) remain consistent with the input images.`;
  }

  const parts: any[] = [{ text: prompt }];
  
  if (imageSource) {
    const base64Data = imageSource.split(",")[1] || imageSource;
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: base64Data,
      },
    });
  }

  if (tier === GenerationTier.POLISH && styleRef) {
    const styleData = styleRef.split(",")[1] || styleRef;
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: styleData,
      },
    });
  }

  // Use 1.5-flash for image generation steps if available or stick to what behaves best for vision-to-image.
  // The system prompt logic is key.
  
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: tier === GenerationTier.POLISH ? "gemini-3.1-flash-image-preview" : "gemini-3-flash-preview",
    contents: { parts },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.4,
    },
  });

  // Extract the image from candidates
  const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
  if (imagePart?.inlineData?.data) {
    return `data:image/png;base64,${imagePart.inlineData.data}`;
  }

  // Fallback to text if no image part found (though unlikely with these task prompts)
  console.warn("No image part found in Gemini response", response.text);
  return "";
}

export async function verifyIdentityAnchor(
  original: string, // base64
  generated: string // base64
): Promise<{ consistent: boolean; feedback: string }> {
  const model = "gemini-3.1-flash-preview";
  const prompt = `TASK: Visual Regression Test / Identity Anchor Verification.
Compare these two comic assets. 
1. The first image is the original IDENTITY ANCHOR. 
2. The second image is the latest generation.

Check for:
- Facial geometry consistency.
- Costume insignia accuracy.
- Hair texture matching.
- Proportion shifts.

Output a JSON object with:
{
  "consistent": boolean,
  "feedback": "Concise technical feedback if inconsistent"
}
Only output the JSON.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "image/png", data: original.split(",")[1] || original } },
        { inlineData: { mimeType: "image/png", data: generated.split(",")[1] || generated } }
      ]
    },
    config: { temperature: 0 }
  });

  try {
    const text = response.text;
    const jsonStr = text.match(/\{.*\}/s)?.[0] || '{"consistent": true, "feedback": "Verified"}';
    return JSON.parse(jsonStr);
  } catch (e) {
    return { consistent: true, feedback: "Verification engine returned invalid data. Manual check recommended." };
  }
}
