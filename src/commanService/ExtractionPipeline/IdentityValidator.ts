import { ExtractedSignals } from "../../Interface/ExtractionPipeline/IExtractedSignals";

export class IdentityValidator {

  validateSignals(
    signals: ExtractedSignals
  ): ExtractedSignals {

    return {
      ...signals,

      mrn: this.isValidMRN(signals.mrn)
        ? signals.mrn
        : null,

      patientName: this.isValidName(signals.patientName)
        ? signals.patientName
        : null,

      normalizedName: this.isValidName(signals.normalizedName)
        ? signals.normalizedName
        : null,

      dob: this.isValidDOB(signals.dob)
        ? signals.dob
        : null,

      gender: this.isValidGender(signals.gender)
        ? signals.gender
        : null,

      facility: this.isValidFacility(signals.facility)
        ? signals.facility
        : null,

      confidence: this.adjustConfidence(signals)
    };
  }

  private isValidMRN(mrn?: string | null): boolean {

    if (!mrn) return false;

    if (mrn.length < 4) return false;

    if (mrn.length > 20) return false;

    return /^[A-Z0-9\-]+$/.test(mrn);
  }

  private isValidName(name?: string | null): boolean {

    if (!name) return false;

    if (name.length < 3) return false;

    if (name.length > 120) return false;

    const invalidTokens = [
      "hospital",
      "clinic",
      "center",
      "medical",
      "report",
      "progress note"
    ];

    const lower = name.toLowerCase();

    for (const token of invalidTokens) {

      if (lower.includes(token)) {
        return false;
      }
    }

    return /^[a-z\s,.'-]+$/i.test(name);
  }

  private isValidDOB(dob?: string | null): boolean {

    if (!dob) return false;

    const pattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!pattern.test(dob)) {
      return false;
    }

    const date = new Date(dob);

    if (Number.isNaN(date.getTime())) {
      return false;
    }

    const now = new Date();

    if (date > now) {
      return false;
    }

    const year = date.getFullYear();

    if (year < 1900) {
      return false;
    }

    return true;
  }

  private isValidGender(
    gender?: string | null
  ): gender is "male" | "female" | "other" {

    if (!gender) return false;

    return ["male", "female", "other"].includes(gender);
  }

  private isValidFacility(
    facility?: string | null
  ): boolean {

    if (!facility) return false;

    if (facility.length < 3) return false;

    if (facility.length > 120) return false;

    return /^[a-z\s]+$/i.test(facility);
  }

  private adjustConfidence(
    signals: ExtractedSignals
  ) {

    return {
      mrn: this.isValidMRN(signals.mrn)
        ? signals.confidence.mrn ?? 0
        : 0,

      patientName: this.isValidName(signals.patientName)
        ? signals.confidence.patientName ?? 0
        : 0,

      dob: this.isValidDOB(signals.dob)
        ? signals.confidence.dob ?? 0
        : 0,

      gender: this.isValidGender(signals.gender)
        ? signals.confidence.gender ?? 0
        : 0,

      facility: this.isValidFacility(signals.facility)
        ? signals.confidence.facility ?? 0
        : 0
    };
  }
}