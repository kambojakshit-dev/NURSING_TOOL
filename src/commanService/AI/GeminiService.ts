// GeminiService.ts
const { GoogleGenAI } = require("@google/genai");
import { env } from "../../config/env";
import { buildMedicalPrompt } from "../../utils/ai/buildMedicalPrompt";

const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY
});

export class GeminiService {
  static async generateFinalReport(params: {
    extractedText: string;
  }): Promise<string> {
    const { extractedText } = params;

    const prompt = buildMedicalPrompt(extractedText);
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.1
      }
    });

    const output = response.text?.trim();

    if (!output) {
      throw new Error("EMPTY_GEMINI_RESPONSE");
    }

    return output;
  }
}
