import { Types } from "mongoose";
import { DocumentStatus } from "../../enums/DocumentStatus";

export interface CreateDocumentRepoDTO {
  nurseId: Types.ObjectId;
  mrn: string | null;
  sourceDocuments: {
    fileName: string;
    s3Key: string;
    sizeInKB?: number;
    uploadedAt: Date;
  }[];
  expiresAt: Date;
  aiPromptVersion: string;
  status: DocumentStatus;
};