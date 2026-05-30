export type PatientGender = "male" | "female" | "other";

export function normalizePatientGender(
  raw?: string | null
): PatientGender | null {
  if (!raw) return null;

  const value = raw.toLowerCase().trim();

  if (value === "male" || value === "m") return "male";
  if (value === "female" || value === "f") return "female";

  return "other";
}
