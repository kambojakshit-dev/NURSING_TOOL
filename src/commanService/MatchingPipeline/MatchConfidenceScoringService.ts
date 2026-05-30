export class MatchConfidenceScoringService {

  computeScore(params: {

    incomingMRN?: string | null;

    incomingFacility?: string | null;

    incomingName?: string | null;

    incomingDOB?: string | null;

    incomingGender?: string | null;

    existingMRNs?: string[];

    existingFacilities?: string[];

    existingName?: string | null;

    existingDOB?: string | null;

    existingGender?: string | null;
  }): {

    score: number;

    matchedFields: string[];
  } {

    const {

      incomingMRN,
      incomingFacility,
      incomingName,
      incomingDOB,
      incomingGender,

      existingMRNs,
      existingFacilities,
      existingName,
      existingDOB,
      existingGender
    } = params;

    const matchedFields: string[] = [];

    /**
     * RULE 1
     * MRN + facility
     */

    if (
      incomingMRN &&
      existingMRNs?.includes(incomingMRN) &&
      incomingFacility &&
      existingFacilities?.includes(incomingFacility)
    ) {

      matchedFields.push("mrn", "facility");

      return {
        score: 100,
        matchedFields
      };
    }

    /**
     * RULE 2
     * MRN only
     */

    if (
      incomingMRN &&
      existingMRNs?.includes(incomingMRN)
    ) {

      matchedFields.push("mrn");

      return {
        score: 70,
        matchedFields
      };
    }

    /**
     * RULE 3
     * name + dob + gender
     */

    if (
      incomingName &&
      incomingDOB &&
      incomingGender &&
      existingName === incomingName &&
      existingDOB === incomingDOB &&
      existingGender === incomingGender
    ) {

      matchedFields.push(
        "name",
        "dob",
        "gender"
      );

      return {
        score: 85,
        matchedFields
      };
    }

    /**
     * RULE 4
     * name + dob
     */

    if (
      incomingName &&
      incomingDOB &&
      existingName === incomingName &&
      existingDOB === incomingDOB
    ) {

      matchedFields.push(
        "name",
        "dob"
      );

      return {
        score: 70,
        matchedFields
      };
    }

    /**
     * RULE 5
     * name only
     */

    if (
      incomingName &&
      existingName === incomingName
    ) {

      matchedFields.push("name");

      return {
        score: 40,
        matchedFields
      };
    }

    return {
      score: 0,
      matchedFields
    };
  }
}