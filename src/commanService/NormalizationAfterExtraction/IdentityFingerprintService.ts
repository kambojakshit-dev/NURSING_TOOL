import crypto from "crypto";
export class IdentityFingerprintService {

  generateFingerprint(params: {
    nurseId: string;
    normalizedName?: string | null;
    dob?: string | null;
    gender?: string | null;
  }): string {

    const {
      nurseId,
      normalizedName,
      dob,
      gender
    } = params;

    /**
     * Build identity string progressively
     */

    const parts: string[] = [];

    if (normalizedName)
      parts.push(normalizedName);

    if (dob)
      parts.push(dob);

    if (gender)
      parts.push(gender);


    /**
     * If no usable identity signals exist,
     * generate temporary fingerprint
     */

    if (parts.length === 0) {

      return `TEMP-${nurseId}-${Date.now()}`;
    }


    /**
     * Deterministic fingerprint
     */

    const base =
      `${nurseId}|${parts.join("|")}`;

    return this.hash(base);
  }


private hash(input: string): string {
  return crypto
    .createHash("sha256")
    .update(input)
    .digest("hex");
}
}