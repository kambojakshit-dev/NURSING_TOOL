import { ExtractedSignals }
  from "../../Interface/ExtractionPipeline/IExtractedSignals";

import { RegexIdentityExtractor }
  from "./RegexIdentityExtractor";

import { IdentityNormalizer }
  from "./IdentityNormalizer";

import { IdentityValidator }
  from "./IdentityValidator";

import { GeminiIdentityExtractor }
  from "./GeminiIdentityExtractor";


export class IdentityExtractionService {

  private regexExtractor: RegexIdentityExtractor;
  private normalizer: IdentityNormalizer;
  private validator: IdentityValidator;
  private geminiExtractor: GeminiIdentityExtractor;


  constructor() {
    this.regexExtractor =
      new RegexIdentityExtractor();
    this.normalizer =
      new IdentityNormalizer();
    this.validator =
      new IdentityValidator();
    this.geminiExtractor =
      new GeminiIdentityExtractor();
  }


  async extractSignals(
    rawText: string
  ): Promise<ExtractedSignals> {

    /**
     * STEP 1
     * Regex extraction (HEADER-FIRST STRATEGY)
     */

    const regexSignals =
      await this.regexExtractor
        .extract(rawText);

    /**
     * STEP 2
     * Normalize regex signals
     */

    const normalizedSignals =
      this.normalizer
        .normalizeSignals(regexSignals);


    /**
     * STEP 3
     * Validate normalized signals
     */

    const validatedSignals =
      this.validator
        .validateSignals(normalizedSignals);


    /**
     * STEP 4
     * Decide whether Gemini fallback required
     */

    if (
      !this.requiresGeminiFallback(
        validatedSignals
      )
    ) {
      return validatedSignals;
    }

    if (this.requiresGeminiFallback(validatedSignals)) {
      console.log("Gemini fallback triggered");
    }
    /**
     * STEP 5
     * Gemini fallback extraction
     */

    const geminiSignals =
      await this.geminiExtractor
        .extract(rawText);

    /**
     * STEP 6
     * Normalize Gemini output
     */

    const normalizedGeminiSignals =
      this.normalizer
        .normalizeSignals(geminiSignals);

    /**
     * STEP 7
     * Validate Gemini output
     */

    const validatedGeminiSignals =
      this.validator
        .validateSignals(
          normalizedGeminiSignals
        );

    /**
     * STEP 8
     * Merge regex + Gemini signals
     */

    return this.mergeSignals(
      validatedSignals,
      validatedGeminiSignals
    );
  }


  /**
   * Gemini fallback trigger logic
   *
   * Uses CONFIDENCE instead of null checks
   * to detect corrupted regex extraction
   */

  private requiresGeminiFallback(
    signals: ExtractedSignals
  ): boolean {

    const name =
      signals.patientName?.toLowerCase() ?? "";

    const patientNameConfidence =
      signals.confidence.patientName ?? 0;

    const dobConfidence =
      signals.confidence.dob ?? 0;


    /**
     * Missing patient name
     */

    if (!signals.patientName)
      return true;


    /**
     * Name contains clinical noise
     */

    const junkTokens = [

      "date",
      "fracture",
      "status",
      "course",
      "hospital",
      "summary",
      "diagnosis",
      "admission",
      "discharge",
      "consult",
      "provider",
      "physician"
    ];

    if (
      junkTokens.some(token =>
        name.includes(token)
      )
    )
      return true;


    /**
     * Name structure invalid
     * Expect:
     * Last, First
     * OR First Middle Last
     */

    const validCommaFormat =
      /^[a-z]+,\s[a-z]+$/i.test(
        signals.patientName
      );

    const validWordFormat =
      /^[a-z]+\s[a-z]+(\s[a-z]+)?$/i.test(
        signals.patientName
      );

    if (
      !validCommaFormat &&
      !validWordFormat
    )
      return true;


    /**
     * Weak DOB
     */

    if (
      !signals.dob ||
      dobConfidence < 0.85
    )
      return true;

    /**
     * No institutional anchor
     */

    if (
      !signals.mrn &&
      !signals.facility
    )
      return true;


    /**
     * Gender missing + weak name confidence
     */

    if (
      !signals.gender &&
      patientNameConfidence < 0.9
    )
      return true;


    return false;
  }

  /**
   * Merge regex + Gemini outputs safely
   *
   * Regex preferred when strong
   * Gemini fills gaps otherwise
   */

  private mergeSignals(
    regexSignals: ExtractedSignals,
    geminiSignals: ExtractedSignals
  ): ExtractedSignals {

    const regexName =
      regexSignals.patientName?.toLowerCase() ?? "";

    const invalidNameTokens = [

      "date",
      "fracture",
      "status",
      "course",
      "hospital",
      "summary",
      "diagnosis",
      "admission",
      "discharge",
      "consult",
      "provider",
      "physician"

    ];

    const regexNameInvalid =
      invalidNameTokens.some(token =>
        regexName.includes(token)
      );

    console.log("Regex name:", regexSignals.patientName);
    console.log("Gemini name:", geminiSignals.patientName);
    console.log("Regex invalid:", regexNameInvalid);
    return {

      mrn:
        regexSignals.mrn ??
        geminiSignals.mrn ??
        null,


      patientName:
        regexNameInvalid
          ? geminiSignals.patientName
          : (
            regexSignals.patientName ??
            geminiSignals.patientName ??
            null
          ),


      normalizedName:
        regexNameInvalid
          ? geminiSignals.normalizedName
          : (
            regexSignals.normalizedName ??
            geminiSignals.normalizedName ??
            null
          ),


      dob:
        regexSignals.dob ??
        geminiSignals.dob ??
        null,


      gender:
        regexSignals.gender ??
        geminiSignals.gender ??
        null,


      facility:
        regexSignals.facility ??
        geminiSignals.facility ??
        null,


      confidence: {

        mrn: Math.max(
          regexSignals.confidence.mrn ?? 0,
          geminiSignals.confidence.mrn ?? 0
        ),

        patientName: Math.max(
          regexSignals.confidence.patientName ?? 0,
          geminiSignals.confidence.patientName ?? 0
        ),

        dob: Math.max(
          regexSignals.confidence.dob ?? 0,
          geminiSignals.confidence.dob ?? 0
        ),

        gender: Math.max(
          regexSignals.confidence.gender ?? 0,
          geminiSignals.confidence.gender ?? 0
        ),

        facility: Math.max(
          regexSignals.confidence.facility ?? 0,
          geminiSignals.confidence.facility ?? 0
        )
      }
    };
  };
}