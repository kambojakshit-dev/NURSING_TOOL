export function normalizePatientString(
  value?: string | null
): string | null {
  if (!value) return null;

  const cleaned = value.trim();

  if (
    cleaned.length === 0 ||
    cleaned.toLowerCase() === "unknown" ||
    cleaned.toLowerCase() === "n/a"
  ) {
    return null;
  }

  return cleaned;
}

export function normalizePatientAge(
  age?: number | null
): number | null {
  if (age === undefined || age === null) return null;

  if (age <= 0) return null;

  return age;
}
