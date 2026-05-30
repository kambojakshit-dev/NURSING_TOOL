import { ExtractedSignals } from "../../Interface/ExtractionPipeline/IExtractedSignals";

export class IdentityNormalizer {

  normalizeSignals(
    signals: ExtractedSignals
  ): ExtractedSignals {

    return {
      ...signals,

      normalizedName: this.normalizeName(signals.patientName),

      facility: this.normalizeFacility(signals.facility),

      dob: this.normalizeDOB(signals.dob),

      gender: this.normalizeGender(signals.gender),

      mrn: this.normalizeMRN(signals.mrn)
    };
  }

  normalizeName(name?: string | null): string | null {

    if (!name) return null;

    return name
      .toLowerCase()
      .replace(/[^a-z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  normalizeFacility(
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

  normalizeDOB(dob?: string | null): string | null {

    if (!dob) return null;

    const cleaned = dob.trim();

    const slashFormat =
      /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/;

    const match = cleaned.match(slashFormat);

    if (!match) return null;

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

  normalizeGender(
    gender?: string | null
  ): "male" | "female" | "other" | null {

    if (!gender) return null;

    const normalized = gender.toLowerCase().trim();

    if (normalized === "male") return "male";

    if (normalized === "female") return "female";

    return "other";
  }

  normalizeMRN(mrn?: string | null): string | null {

    if (!mrn) return null;

    return mrn
      .toUpperCase()
      .replace(/[^A-Z0-9\-]/g, "")
      .trim();
  }

  generateIdentityFingerprint(
    adminId: string,
    nurseId: string,
    normalizedName?: string | null,
    dob?: string | null,
    gender?: string | null
  ): string | null {

    if (!normalizedName || !dob || !gender) {
      return null;
    }

    const base = `${adminId}|${nurseId}|${normalizedName}|${dob}|${gender}`;

    return this.simpleHash(base);
  }

  private simpleHash(input: string): string {

    let hash = 0;

    for (let i = 0; i < input.length; i++) {

      const char = input.charCodeAt(i);

      hash = (hash << 5) - hash + char;

      hash |= 0;
    }

    return hash.toString();
  }
}