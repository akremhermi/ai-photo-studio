
import { GoogleGenAI, Modality } from "@google/genai";
import type { EditedImageResult } from '../types';

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve(''); // Should not happen with readAsDataURL
      }
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const editImageWithPrompt = async (imageFile: File, prompt: string): Promise<EditedImageResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imagePart = await fileToGenerativePart(imageFile);
  const textPart = { text: prompt };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });
    
    let editedImageBase64: string | null = null;
    let mimeType: string | null = null;
    let aiTextResponse: string | null = null;

    if (response.candidates && response.candidates[0] && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          aiTextResponse = part.text;
        } else if (part.inlineData) {
          editedImageBase64 = part.inlineData.data;
          mimeType = part.inlineData.mimeType;
        }
      }
    }

    if (!editedImageBase64 && !aiTextResponse) {
      throw new Error("The AI did not return a valid image or text response. It might have been blocked.");
    }

    return {
      imageDataUrl: editedImageBase64 && mimeType ? `data:${mimeType};base64,${editedImageBase64}` : null,
      textResponse: aiTextResponse,
      mimeType: mimeType
    };

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Failed to generate image. Please check the prompt or try again later.');
  }
};
