export interface SignalConfidence {
  mrn?: number;
  patientName?: number;
  dob?: number;
  gender?: number;
  facility?: number;
}

export interface ExtractedSignals {
  mrn?: string | null;
  patientName?: string | null;
  normalizedName?: string | null;
  dob?: string | null;
  gender?: "male" | "female" | "other" | null;
  facility?: string | null;

  confidence: SignalConfidence;
}