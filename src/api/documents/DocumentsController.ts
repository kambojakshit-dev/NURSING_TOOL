import { NextFunction, Request, Response } from "express";
import { UploadedFile } from "express-fileupload";
import { AuthRequest } from "../../middleware/auth.middleware";
import { DocumentService } from "./DocumentsService";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";
import { DocumentStatus } from "../../enums/DocumentStatus";

export class DocumentController {
  private service: DocumentService;

  constructor() {
    this.service = new DocumentService();
  }

  uploadDocuments = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const nurseId = req.user!.userId;
    const uploaded = req.files?.documents;

    if (!uploaded) {
      handleServiceResponse(
        {
          success: false,
          message: "At least one document is required",
          responseObject: null,
          statusCode: 400
        },
        res
      );
      return;
    }

    const documents: UploadedFile[] = Array.isArray(uploaded)
      ? uploaded
      : [uploaded];

    const serviceResponse = await this.service.uploadDocuments({
      nurseId,
      documents
    });

    handleServiceResponse(serviceResponse, res);
  };

  confirmUpload = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const { uploadId, action, targetDocId } = req.body;
    const nurseId = req.user!.userId;
    const serviceResponse =
      await this.service.confirmUpload({
        uploadId,
        action,
        nurseId,
        targetDocId
      });

    handleServiceResponse(
      serviceResponse,
      res
    );
  };

  extractText = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    const { documentId, subDocumentId } = req.params;

    if (
      !documentId ||
      Array.isArray(documentId) ||
      !subDocumentId ||
      Array.isArray(subDocumentId)
    ) {
      handleServiceResponse(
        {
          success: false,
          message: "Invalid documentId or subDocumentId",
          responseObject: null,
          statusCode: 400
        },
        res
      );
      return;
    }

    const nurseId = req.user?.userId;

    if (!nurseId) {
      handleServiceResponse(
        {
          success: false,
          message: "Unauthorized",
          responseObject: null,
          statusCode: 401
        },
        res
      );
      return;
    }

    const serviceResponse = await this.service.extractText({
      documentId,
      subDocumentId,
      nurseId
    });

    handleServiceResponse(serviceResponse, res, next);
  };

  extractSummary = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const { documentId } = req.params;

    if (!documentId || Array.isArray(documentId)) {
      handleServiceResponse(
        {
          success: false,
          message: "Invalid documentId",
          responseObject: null,
          statusCode: 400
        },
        res
      );
      return;
    }

    const nurseId = req.user!.userId;

    const serviceResponse = await this.service.extractSummary({
      documentId,
      nurseId
    });

    handleServiceResponse(serviceResponse, res,next);
  };

  generateReport = async (
    req: AuthRequest,
    res: Response,
    // next: NextFunction
  ): Promise<void> => {

    const nurseId = req.user?.userId;

    if (!nurseId) {
      handleServiceResponse(
        {
          success: false,
          message: "Unauthorized",
          responseObject: null,
          statusCode: 401
        },
        res
      );
      return;
    }

    const { documentId, subDocumentIds } = req.body;

    const serviceResponse =
      await this.service.generateReport({
        documentId,
        subDocumentIds,
        nurseId
      });

    handleServiceResponse(serviceResponse, res);
  };

  getNurseDocumentCount = async (
    req: Request,
    res: Response,
    // next: NextFunction
  ): Promise<void> => {
    const { nurseId } = req.body;

    const serviceResponse =
      await this.service.getDocumentCountByNurseId(nurseId);

    handleServiceResponse(serviceResponse, res);
  };

  getSystemDocumentCountByStatus = async (
    _req: Request,
    res: Response,
    // next: NextFunction
  ): Promise<void> => {
    const serviceResponse =
      await this.service.getSystemDocumentCountByStatus();

    handleServiceResponse(serviceResponse, res);
  };

  updatePatientDetails = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const {
      documentId,
      patientName,
      patientGender,
      patientDOB,
      patientAge
    } = req.body;

    const nurseId = req.user!.userId;

    const serviceResponse =
      await this.service.updatePatientDetails({
        documentId,
        nurseId,
        patientName,
        patientGender,
        patientDOB,
        patientAge
      });

    handleServiceResponse(serviceResponse, res);
  };

  deleteDocument = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const nurseId = req.user?.userId;

    if (!nurseId) {
      handleServiceResponse(
        {
          success: false,
          message: "Unauthorized",
          responseObject: null,
          statusCode: 401
        },
        res
      );
      return;
    }

    const rawSubDocumentId = req.params.subDocumentId;

    const subDocumentId =
      Array.isArray(rawSubDocumentId)
        ? rawSubDocumentId[0]
        : rawSubDocumentId;

    const serviceResponse =
      await this.service.deleteSubDocument({
        subDocumentId,
        nurseId
      });

    handleServiceResponse(serviceResponse, res);
  };


  listDocuments = async (
    req: AuthRequest,
    res: Response,
    // next: NextFunction
  ): Promise<void> => {
    const nurseId = req.user!.userId;

    const rawStatus = req.query.status;
    const status =
      typeof rawStatus === "string"
        ? (rawStatus as DocumentStatus)
        : undefined;
    const page = req.query.page
      ? Number(req.query.page)
      : 1;

    const limit = req.query.limit
      ? Number(req.query.limit)
      : 10;
    const serviceResponse =
      await this.service.listDocuments({
        nurseId,
        status,
        page,
        limit
      });

    handleServiceResponse(serviceResponse, res);
  };

  getDocumentById = async (
    req: AuthRequest,
    res: Response,
    // next: NextFunction
  ): Promise<void> => {
    const rawDocumentId = req.params.documentId;
    const nurseId = req.user!.userId;

    const documentId = Array.isArray(rawDocumentId)
      ? rawDocumentId[0]
      : rawDocumentId;

    const serviceResponse =
      await this.service.getDocumentById({
        documentId,
        nurseId
      });

    handleServiceResponse(serviceResponse, res);
  };

  listAdminDocumentLogs = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const { page, limit, status, search, startDate, endDate } = req.query;

    const adminId = req.user?.userId;

    const parsedStatus =
      typeof status === "string"
        ? (status as DocumentStatus)
        : undefined;

    const serviceResponse =
      await this.service.listAdminDocumentLogs({
        adminId,
        status: parsedStatus,
        search: typeof search === "string" ? search : undefined,
        startDate: typeof startDate === "string" ? startDate : undefined,
        endDate: typeof endDate === "string" ? endDate : undefined,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 10
      });

    handleServiceResponse(serviceResponse, res);
  };

  getExtractedTextFromCache = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const nurseId = req.user?.userId;

    if (!nurseId) {
      handleServiceResponse(
        {
          success: false,
          message: "Unauthorized",
          responseObject: null,
          statusCode: 401
        },
        res
      );
      return;
    }

    const { documentIds } = req.body;

    const normalizedIds: string[] =
      typeof documentIds === "string"
        ? [documentIds]
        : documentIds;

    const serviceResponse =
      await this.service.getExtractedTextFromCache({
        documentIds: normalizedIds,
        nurseId
      });

    handleServiceResponse(serviceResponse, res);
  };

  deleteEntireDocument = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const nurseId = req.user?.userId;

    if (!nurseId) {
      handleServiceResponse(
        {
          success: false,
          message: "Unauthorized",
          responseObject: null,
          statusCode: 401
        },
        res
      );
      return;
    }

    const rawDocumentId = req.params.documentId;

    const documentId =
      Array.isArray(rawDocumentId)
        ? rawDocumentId[0]
        : rawDocumentId;

    const serviceResponse =
      await this.service.deleteEntireDocument({
        documentId,
        nurseId
      });

    handleServiceResponse(serviceResponse, res);
  };

  getSignedUrl = async (
    req: AuthRequest,
    res: Response,
    // next: NextFunction 
  ): Promise<void> => {

    const { s3Key } = req.body;

    const serviceResponse =
      await this.service.getSignedUrl(s3Key);

    handleServiceResponse(serviceResponse, res);
  };

  downloadDocument = async (
    req: AuthRequest,
    res: Response,
  ): Promise<void> => {

    const { s3Key } = req.body;

    const serviceResponse =
      await this.service.downloadDocument(s3Key);

    if (!serviceResponse.success || !serviceResponse.responseObject) {
      handleServiceResponse(serviceResponse, res);
      return;
    }

    const { buffer } = serviceResponse.responseObject;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=document.pdf"
    );

    res.send(buffer);
  };
}
