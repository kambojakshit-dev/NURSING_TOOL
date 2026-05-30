export class FacilityNormalizer {

  normalize(
    facility?: string | null
  ): string | null {

    if (!facility) return null;

    return facility
      .toLowerCase()
      .replace(
        /\b(hospital|medical center|health system|clinic|center)\b/g,
        ""
      )
      .replace(/[^a-z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
}