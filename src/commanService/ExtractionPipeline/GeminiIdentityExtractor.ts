import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env";
import { ExtractedSignals } from "../../Interface/ExtractionPipeline/IExtractedSignals";

const ai = new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY
});

export class GeminiIdentityExtractor {

    async extract(rawText: string): Promise<ExtractedSignals> {

        const prompt = this.buildPrompt(rawText.slice(0, 2000));

        const callGemini = async () => {

            const response =
                await ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: [
                        {
                            role: "user",
                            parts: [{ text: prompt }]
                        }
                    ],
                    config: { temperature: 0 }
                });

            console.log("Gemini full response:", response);

            const output =
                response.text ??
                response.candidates?.[0]?.content?.parts?.[0]?.text ??
                null;

            console.log("Gemini output:", output);

            if (!output) {
                return this.emptySignals();
            }

            const parsed = this.safeJsonParse(output);

            console.log("Gemini parsed JSON:", parsed);

            return this.mapToSignals(parsed);
        };

        try {
            return await callGemini();
        }

        catch (err: any) {

            if (err.status === 503) {

                console.warn("Gemini overloaded — retrying once");

                await new Promise(r => setTimeout(r, 1200));

                return await callGemini();
            }

            if (err.status === 429) {

                console.warn("Gemini quota exhausted — skipping fallback");

                return this.emptySignals();
            }

            console.error("Gemini extraction failed:", err);

            return this.emptySignals();
        }
    };

    private buildPrompt(text: string): string {

        return `
Extract structured patient identity information from the medical document text below.

Return ONLY valid JSON.

Schema:

{
  "mrn": string | null,
  "patientName": string | null,
  "dob": string | null,
  "gender": "male" | "female" | "other" | null,
  "facility": string | null
}

Rules:
-Extract only institutional facility names
-not departments
-not providers
-not units
- Extract MRN only if explicitly labeled.
- Extract DOB only if clearly associated with patient.
- Normalize gender values to: male, female, other.
- Do NOT guess missing values.
- If value not present return null.
- Output JSON only.

Document:

${text}
`;
    }

    private safeJsonParse(text: string): any {

        try {

            const cleaned =
                text
                    .replace(/```json/g, "")
                    .replace(/```/g, "")
                    .trim();

            return JSON.parse(cleaned);

        } catch {

            return {};
        }
    }

    private mapToSignals(
        parsed: any
    ): ExtractedSignals {

        return {

            mrn:
                parsed?.mrn ?? null,

            patientName:
                parsed?.patientName ?? null,

            normalizedName: null,

            dob:
                parsed?.dob ?? null,

            gender:
                parsed?.gender ?? null,

            facility:
                parsed?.facility ?? null,

            confidence: {

                mrn:
                    parsed?.mrn ? 0.85 : 0,

                patientName:
                    parsed?.patientName ? 0.80 : 0,

                dob:
                    parsed?.dob ? 0.85 : 0,

                gender:
                    parsed?.gender ? 0.70 : 0,

                facility:
                    parsed?.facility ? 0.75 : 0
            }
        };
    }

    private emptySignals(): ExtractedSignals {

        return {

            mrn: null,
            patientName: null,
            normalizedName: null,
            dob: null,
            gender: null,
            facility: null,

            confidence: {
                mrn: 0,
                patientName: 0,
                dob: 0,
                gender: 0,
                facility: 0
            }
        };
    }
}