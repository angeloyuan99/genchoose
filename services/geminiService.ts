
import { GoogleGenAI, Type } from "@google/genai";
import { TraitWeights, PersonalityAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Helper to perform retries with exponential backoff
 */
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3, baseDelay = 2000): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isQuotaError = error?.message?.includes('429') || error?.status === 429 || error?.code === 429;
      
      if (isQuotaError && i < maxRetries - 1) {
        // Wait for (baseDelay * 2^i) ms
        const delay = baseDelay * Math.pow(2, i);
        console.warn(`Quota exceeded. Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

/**
 * Generates two highly similar image prompts that differ in exactly one stylistic way
 */
export async function generateNextPair(currentRound: number): Promise<{
  leftPrompt: string;
  rightPrompt: string;
  leftWeights: TraitWeights;
  rightWeights: TraitWeights;
}> {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a pair of image concepts for an aesthetic test.
      The images must share the EXACT SAME subject (e.g., "A lone pine tree in a field", "A cup of coffee on a wooden table").
      The ONLY difference between them should be one specific stylistic dimension (e.g., lighting, art style, lens focus, or color temperature).
      
      Example:
      Subject: A vintage camera on a velvet cloth.
      Option A style: Warm, golden-hour sunlight with high vibrancy.
      Option B style: Cool, blue-toned moonlight with muted colors.
      
      Round number: ${currentRound}.
      Provide the two full prompts and the scores from -1 to 1 for the five traits: vibrancy, complexity, organic, energy, and mood.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            leftPrompt: { type: Type.STRING },
            rightPrompt: { type: Type.STRING },
            leftWeights: {
              type: Type.OBJECT,
              properties: {
                vibrancy: { type: Type.NUMBER },
                complexity: { type: Type.NUMBER },
                organic: { type: Type.NUMBER },
                energy: { type: Type.NUMBER },
                mood: { type: Type.NUMBER },
              }
            },
            rightWeights: {
              type: Type.OBJECT,
              properties: {
                vibrancy: { type: Type.NUMBER },
                complexity: { type: Type.NUMBER },
                organic: { type: Type.NUMBER },
                energy: { type: Type.NUMBER },
                mood: { type: Type.NUMBER },
              }
            }
          },
          required: ["leftPrompt", "rightPrompt", "leftWeights", "rightWeights"]
        }
      }
    });

    return JSON.parse(response.text);
  });
}

/**
 * Generates an actual image using the nano banana model
 */
export async function generateImage(prompt: string): Promise<string> {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A clean, professional photo of: ${prompt}. High quality, cinematic, realistic textures, no text.` }],
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4",
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Failed to generate image data");
  });
}

/**
 * Analyzes the final score to produce a personality profile
 */
export async function analyzeProfile(scores: TraitWeights): Promise<PersonalityAnalysis> {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Look at these style preference scores (-1 to 1):
      Brightness/Boldness: ${scores.vibrancy}
      Detail Level: ${scores.complexity}
      Nature vs City: ${scores.organic}
      Energy Level: ${scores.energy}
      Overall Vibe: ${scores.mood}

      Give me a fun 'Style Persona' title and a friendly, encouraging 2-sentence description of their taste. Avoid scientific or clinical words. Use words like 'Vibe', 'Look', 'Aesthetic'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            archetype: { type: Type.STRING },
            keyTraits: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "description", "archetype", "keyTraits"]
        }
      }
    });

    return JSON.parse(response.text);
  });
}
