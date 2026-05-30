import { DocumentStatus } from "../../enums/DocumentStatus";

export interface ListDocumentLogsDTO {
  nurseId?: string;
  status?: DocumentStatus;
};

export interface SourceDocument {
  s3Key: string;
  uploadedAt: Date;
};