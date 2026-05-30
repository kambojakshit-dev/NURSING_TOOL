export interface MatchingCandidate {

  docId: string;

  matchedFields: string[];

  confidence?: number;
}