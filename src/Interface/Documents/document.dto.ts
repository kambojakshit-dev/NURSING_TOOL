export interface ExtractSummaryInput {
  documentId: string;
  nurseId: string;
};
export interface UpdatePatientDetailsDTO {
  documentId: string;
  nurseId: string;
  patientName?: string | null;
  patientGender?: string | null;
  patientDOB?: string | null;
  patientAge?: number | null;
};

export interface GetExtractedTextFromCacheDTO {
  documentIds: string[];
  nurseId: string;
};

export interface ExtractSubDocumentDTO {
  documentId: string;
  subDocumentId: string;
  nurseId: string;
}