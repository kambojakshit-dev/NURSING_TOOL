export type MatchDecision =
  | "AUTO_MATCH"
  | "PARTIAL_MATCH"
  | "NO_MATCH";

export interface MatchCandidate {

  docId: string;

  score: number;

  matchedFields: string[];
}

export interface ResidentCaseMatchResult {

  decision: MatchDecision;

  bestMatch?: MatchCandidate;

  candidates: MatchCandidate[];
}