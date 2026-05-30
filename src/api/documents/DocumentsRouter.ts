import { Router } from "express";
import { DocumentController } from "./DocumentsController";
import {
  uploadDocumentValidator, getDocumentByIdValidator, generateReportValidator,
  getNurseDocumentCountValidator, updatePatientDetailsValidator, deleteSubDocumentValidator,
  listDocumentsValidator, listAdminDocumentLogsValidator,
  getSignedUrlValidator,
  downloadDocumentValidator
} from "./validators/documents.validator";
import {confirmUploadValidator} from "./validators/confirmUpload.validator";
import { validateRequest } from "../../middleware/validateRequest";
import { authMiddleware } from "../../middleware/auth.middleware";
import { encryptResponseMiddleware } from "../../middleware/encryptResponse.middleware";

const documentRouter = Router();
const controller = new DocumentController();

documentRouter.post(
  "/upload",
  authMiddleware,
  uploadDocumentValidator,
  validateRequest,
  controller.uploadDocuments
);

documentRouter.post(
  "/confirm-upload",
  authMiddleware,
  confirmUploadValidator,
  validateRequest,
  controller.confirmUpload
);

documentRouter.post(
  "/:documentId/sub-document/:subDocumentId/extract-text",
  authMiddleware,
  controller.extractText,
  encryptResponseMiddleware
);

documentRouter.post(
  "/:documentId/extract-summary",
  authMiddleware,
  controller.extractSummary,
  encryptResponseMiddleware
);

documentRouter.post(
  "/generate-report",
  authMiddleware,
  generateReportValidator,
  validateRequest,
  controller.generateReport,
  // encryptResponseMiddleware
);

documentRouter.post(
  "/count",
  getNurseDocumentCountValidator,
  validateRequest,
  controller.getNurseDocumentCount,
  // encryptResponseMiddleware
);

documentRouter.get(
  "/status-count",
  controller.getSystemDocumentCountByStatus,
  // encryptResponseMiddleware
);

documentRouter.post(
  "/update-patient-details",
  authMiddleware,
  updatePatientDetailsValidator,
  validateRequest,
  controller.updatePatientDetails
);

documentRouter.delete(
  "/sub-document/:subDocumentId",
  authMiddleware,
  deleteSubDocumentValidator,
  validateRequest,
  controller.deleteDocument
);


documentRouter.get(
  "/list-nurse-documents",
  authMiddleware,
  listDocumentsValidator,
  validateRequest,
  controller.listDocuments,
  // encryptResponseMiddleware
);

documentRouter.get(
  "/:documentId",
  authMiddleware,
  getDocumentByIdValidator,
  validateRequest,
  controller.getDocumentById,
  // encryptResponseMiddleware
);

documentRouter.get(
  "/admin/logs",
  authMiddleware,
  listAdminDocumentLogsValidator,
  validateRequest,
  controller.listAdminDocumentLogs,
  // encryptResponseMiddleware
);

documentRouter.post(
  "/get-extracted-text",
  authMiddleware,
  controller.getExtractedTextFromCache
);

documentRouter.delete(
  "/:documentId",
  authMiddleware,
  controller.deleteEntireDocument
);

documentRouter.post(
  "/get-signed-url",
  authMiddleware,
  getSignedUrlValidator,
  validateRequest,
  controller.getSignedUrl,
  // encryptResponseMiddleware
);

documentRouter.post(
  "/download",
  authMiddleware,
  downloadDocumentValidator,
  validateRequest,
  controller.downloadDocument
);
export default documentRouter;