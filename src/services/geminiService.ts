import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GeneratedImage {
  id: string;
  type: string;
  label: string;
  aspectRatio: string;
  url: string | null;
  loading: boolean;
  error: string | null;
}

export const MEDIA_TYPES = [
  { id: 'ig-post', label: 'Instagram Post', aspectRatio: '1:1', promptModifier: 'A highly engaging, vibrant Instagram square post layout, lifestyle product photography style. Pure product focus. Absolutely no people or animals in the frame.' },
  { id: 'ig-reels', label: 'Instagram Reels', aspectRatio: '9:16', promptModifier: 'A dynamic, vertical 9:16 format shot for an Instagram Reels background, cinematic lighting, eye-catching composition framing the product. No people or human hands present in the shot.' },
  { id: 'fb-post', label: 'Facebook Post', aspectRatio: '4:3', promptModifier: 'A clean, professional 4:3 product shot for a Facebook feed advertisement. Well-lit, high-resolution lifestyle environment. Completely empty of any people or humans.' }
];

export async function generateBrandImage(
  productDescription: string,
  mediaType: typeof MEDIA_TYPES[0]
): Promise<string> {
  const finalPrompt = `Focus completely on this product, maintaining its exact consistent appearance: ${productDescription}. ${mediaType.promptModifier} No people, humans, faces, or persons anywhere in the image.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', // "Nano-Banana" model
    contents: {
      parts: [
        {
          text: finalPrompt,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: mediaType.aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const base64EncodeString: string = part.inlineData.data;
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${base64EncodeString}`;
    }
  }

  throw new Error("Não foi possível gerar a imagem. Tente novamente.");
}
