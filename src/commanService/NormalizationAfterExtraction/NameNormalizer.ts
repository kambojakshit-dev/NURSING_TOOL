export class NameNormalizer {

  normalize(name?: string | null): string | null {

    if (!name) return null;

    let cleaned = name
      .toLowerCase()
      .replace(/[^a-z\s,]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (cleaned.includes(",")) {

      const [last, first] = cleaned
        .split(",")
        .map(part => part.trim());

      cleaned = `${first} ${last}`;
    }

    return cleaned
      .replace(/\s+/g, " ")
      .trim();
  }

  chooseCanonicalName(
    existing?: string | null,
    incoming?: string | null
  ): string | null {

    if (!incoming) return existing ?? null;

    if (!existing) return incoming;

    if (incoming.length > existing.length) {
      return incoming;
    }

    return existing;
  }
}