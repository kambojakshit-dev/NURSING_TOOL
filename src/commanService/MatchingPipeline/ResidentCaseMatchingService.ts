import { DocumentModel } from "../../models/Documents";
import { ExtractedSignals } from "../../Interface/ExtractionPipeline/IExtractedSignals";
import {
  ResidentCaseMatchResult,
  MatchCandidate
} from "../../Interface/MatchingPipeline/ResidentCaseMatchResult";

import { MatchConfidenceScoringService } from "./MatchConfidenceScoringService";

export class ResidentCaseMatchingService {

  private scoringService =
    new MatchConfidenceScoringService();

  async findBestMatch(params: {

    nurseId: string;

    signals: ExtractedSignals;

  }): Promise<ResidentCaseMatchResult> {

    const {

      nurseId,
      signals

    } = params;

    /**
     * STEP 1
     * candidate search (nurse-scoped)
     */

    const candidates =
      await DocumentModel.find({

        nurseId,

        $or: [

          { "identifiers.value": signals.mrn },

          {
            "demographics.normalizedName":
              signals.normalizedName
          },

          {
            "demographics.dob":
              signals.dob
          }

        ]

      }).lean();

    if (!candidates.length) {

      return {

        decision: "NO_MATCH",

        candidates: []

      };
    }

    /**
     * STEP 2
     * scoring
     */

    const scoredCandidates:

      MatchCandidate[] = [];

    for (const candidate of candidates) {

      const existingMRNs =
        candidate.identifiers?.map(
          (i: any) => i.value
        ) ?? [];

      const existingFacilities =
        candidate.identifiers?.map(
          (i: any) => i.facilityNormalized
        ) ?? [];

      const {

        score,
        matchedFields

      } = this.scoringService.computeScore({

        incomingMRN: signals.mrn,

        incomingFacility: signals.facility,

        incomingName:
          signals.normalizedName,

        incomingDOB: signals.dob,

        incomingGender:
          signals.gender,

        existingMRNs,

        existingFacilities,

        existingName:
          candidate.demographics
            ?.normalizedName,

        existingDOB:
          candidate.demographics?.dob,

        existingGender:
          candidate.demographics
            ?.gender

      });

      if (score > 0) {

        scoredCandidates.push({

          docId: candidate.docId,

          score,

          matchedFields

        });
      }
    }

    if (!scoredCandidates.length) {

      return {

        decision: "NO_MATCH",

        candidates: []

      };
    }

    /**
     * STEP 3
     * sort descending score
     */

    scoredCandidates.sort(
      (a, b) => b.score - a.score
    );

    const bestMatch =
      scoredCandidates[0];

    /**
     * STEP 4
     * decision logic
     */

    if (bestMatch.score >= 90) {

      return {

        decision: "AUTO_MATCH",

        bestMatch,

        candidates: scoredCandidates

      };
    }

    if (bestMatch.score >= 60) {

      return {

        decision: "PARTIAL_MATCH",

        bestMatch,

        candidates: scoredCandidates

      };
    }

    return {

      decision: "NO_MATCH",

      candidates: []

    };
  }
}