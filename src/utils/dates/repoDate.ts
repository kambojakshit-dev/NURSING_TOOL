export function parseDateToUtc(dateStr: string, endOfDay = false): Date {
  const parts = dateStr.split("-").map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    throw new Error(`Invalid date format: ${dateStr}`);
  }

  const [year, month, day] = parts;

  return endOfDay
    ? new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999))
    : new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
}