export interface ConfirmUploadDTO {

  uploadId: string;

  action: "MERGE" | "CREATE_NEW" | "REJECT";

  targetDocId?: string;
}