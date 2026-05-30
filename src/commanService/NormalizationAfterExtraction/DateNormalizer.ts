export class DateNormalizer {

  normalize(dob?: string | null): string | null {

    if (!dob) return null;

    const cleaned = dob.trim();

    const pattern =
      /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/;

    const match = cleaned.match(pattern);

    if (!match) {

      if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
        return cleaned;
      }

      return null;
    }

    let month = match[1].padStart(2, "0");
    let day = match[2].padStart(2, "0");
    let year = match[3];

    if (year.length === 2) {

      const numericYear = Number(year);

      year =
        numericYear > 30
          ? `19${year}`
          : `20${year}`;
    }

    return `${year}-${month}-${day}`;
  }
}