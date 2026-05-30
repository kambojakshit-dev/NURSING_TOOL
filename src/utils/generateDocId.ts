export function generateDocId(): string {
  return Math.random()
    .toString(16)
    .substring(2, 8);
}