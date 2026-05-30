import { UploadedFile } from "express-fileupload";

export interface BulkUploadNurseDTO {
  file: UploadedFile;
  invitedByAdminId: string;
}
