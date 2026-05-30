export function extractMrn(text: string): string | null {
  const match = text.match(/MRN[:\s]+(\d+)/i);
  return match?.[1] ?? null;
}