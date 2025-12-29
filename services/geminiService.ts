
import { GoogleGenAI, Type } from "@google/genai";
import { Category } from "../types";

export class GeminiService {
  async suggestGoals(category: Category, currentGoals: string[]): Promise<string[]> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I need 5 fresh, motivating, and specific goal suggestions for my 2026 Bingoal card. 
                  Category: ${category}
                  Current goals in this category: ${currentGoals.length > 0 ? currentGoals.join(', ') : 'None yet'}
                  
                  Rules:
                  - Each goal must be under 12 words.
                  - Must be actionable (starts with a verb).
                  - Must be specific and inspiring.
                  - Do not repeat existing goals.`,
        config: {
          systemInstruction: "You are an expert life coach and productivity specialist. You help families create meaningful and balanced yearly goals. You specialize in 'Bingoals' - a fun way to track progress through a bingo-style grid.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'A list of 5 high-quality goal suggestions'
              }
            },
            required: ['suggestions']
          },
          temperature: 0.8,
        }
      });

      const data = JSON.parse(response.text || '{"suggestions": []}');
      return data.suggestions || [];
    } catch (error) {
      console.error("Error fetching AI suggestions:", error);
      return [];
    }
  }
}

export const geminiService = new GeminiService();