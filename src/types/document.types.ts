export interface UploadDocumentInput {
  nurseId: string;
  files: {
    fileName: string;
    s3Key: string;
  }[];
}

export interface GetDocumentByIdInput {
  documentId: string;
}
