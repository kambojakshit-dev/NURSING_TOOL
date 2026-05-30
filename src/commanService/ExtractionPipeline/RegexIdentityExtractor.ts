import { ExtractedSignals }
  from "../../Interface/ExtractionPipeline/IExtractedSignals";

export class RegexIdentityExtractor {

  async extract(
    text: string
  ): Promise<ExtractedSignals> {
    const headerText =
      this.extractHeaderSection(text);
    const cleanedHeader =
      this.preprocessText(headerText);
    const mrn =
      this.extractMRN(cleanedHeader);
    const patientName =
      this.extractPatientName(cleanedHeader);
    const dob =
      this.extractDOB(cleanedHeader);
    const gender =
      this.extractGender(cleanedHeader);
    const facility =
      this.extractFacility(text);

    return {
      mrn,
      patientName,
      normalizedName: null,
      dob,
      gender,
      facility,
      confidence: {
        mrn:
          mrn ? 0.95 : 0,
        patientName:
          patientName ? 0.92 : 0,
        dob:
          dob ? 0.95 : 0,
        gender:
          gender ? 0.75 : 0,
        facility:
          facility ? 0.80 : 0
      }
    };
  }

  /**
   * Limit extraction to header only
   */

  private extractHeaderSection(
    text: string
  ): string {

    return text
      .split("\n")
      .slice(0, 20)
      .join("\n");
  }


  private preprocessText(
    text: string
  ): string {

    return text
      .replace(/\r/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }


  /**
   * MRN extraction
   */

  private extractMRN(
    text: string
  ): string | null {
    const patterns = [
      /MRN[:\s#]*([A-Z0-9\-]+)/i,
      /PATIENT\sMRN[:\s#]*([A-Z0-9\-]+)/i,
      /MRN\s*#[:\s]*([A-Z0-9\-]+)/i,
      /\(MRN\s*([A-Z0-9\-]+)\)/i
    ];
    for (const pattern of patterns) {
      const match =
        text.match(pattern);
      if (match?.[1])
        return match[1].trim();
    }

    return null;
  }


  /**
   * Patient name extraction
   */

  private extractPatientName(
    text: string
  ): string | null {
    const patterns = [
      /([A-Z][a-z]+,\s*[A-Z][a-z]+)\s+DOB:/,
      /Patient Name[:\s]*([A-Za-z ,.'-]+)/i
    ];
    for (const pattern of patterns) {
      const match =
        text.match(pattern);
      if (!match?.[1]) continue;
      let candidate =
        match[1].trim();
      candidate =
        this.cleanTrailingLabels(candidate);
      if (
        this.isInvalidName(candidate)
      ) continue;
      return candidate;
    }

    return null;
  }


  /**
   * Remove trailing junk tokens like:
   * "PATIENT MRN"
   * "DOB"
   * "ACCOUNT NUMBER"
   */

  private cleanTrailingLabels(
    name: string
  ): string {

    return name
      .replace(
        /\b(PATIENT|MRN|DOB|ACCOUNT|NUMBER|VISIT|ID)\b.*$/i,
        ""
      )
      .trim();
  }


  /**
   * Block provider/facility strings
   */

  private isInvalidName(
    name: string
  ): boolean {

    const blacklist = [
      "consulting",
      "physician",
      "hospital",
      "medical center",
      "clinic",
      "department",
      "provider",
      "orthopedics",
      "cardiology"
    ];

    return blacklist.some(
      token =>
        name
          .toLowerCase()
          .includes(token)
    );
  }


  /**
   * DOB extraction
   */

  private extractDOB(
    text: string
  ): string | null {

    const patterns = [
      /DOB[:\s]*([0-9\/\-]+)/i,
      /DATE\sOF\sBIRTH[:\s]*([0-9\/\-]+)/i,
      /BIRTH\sDATE[:\s]*([0-9\/\-]+)/i
    ];

    for (const pattern of patterns) {
      const match =
        text.match(pattern);
      if (match?.[1])
        return match[1].trim();
    }

    return null;
  }


  /**
   * Gender extraction (context-aware)
   */

  private extractGender(
    text: string
  ): "male" | "female" | "other" | null {
    const patterns = [
      /Gender[:\s]*(Male|Female|Other)/i,
      /\b(Male|Female)\b(?=.*DOB)/i
    ];

    for (const pattern of patterns) {

      const match =
        text.match(pattern);
      if (!match) continue;

      return match[1]
        .toLowerCase() as
        | "male"
        | "female"
        | "other";
    }

    return null;
  }


  /**
   * Facility extraction (full doc scan OK)
   */

  private extractFacility(
    text: string
  ): string | null {

    const patterns = [
      /([A-Z][A-Za-z\s]+Medical Center)/i,
      /([A-Z][A-Za-z\s]+Hospital)/i,
      /([A-Z][A-Za-z\s]+Clinic)/i,
      /([A-Z][A-Za-z\s]+Health)/i
    ];

    for (const pattern of patterns) {

      const match =
        text.match(pattern);

      if (match?.[1])
        return match[1].trim();
    }

    return null;
  }
}