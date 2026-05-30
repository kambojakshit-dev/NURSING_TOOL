import { buildMedicalPrompt } from "../utils/ai/buildMedicalPrompt";

/**
 * Maps AI prompt versions to their builders
 * Key MUST match env.AI_PDPM_PROMPT_VERSION
 */
export const PDPM_PROMPTS: Record<
  string,
  (reportText: string) => string
> = {
  PDPM_AUDIT_V1: buildMedicalPrompt
};
