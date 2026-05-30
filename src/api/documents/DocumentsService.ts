import { Types } from "mongoose";
import { UploadedFile } from "express-fileupload";
import * as pdfjsLib from "pdfjs-dist";
import axios from "axios";
import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { DocumentRepository } from "./DocumentsRepository";
import { DOCUMENT_MESSAGES, USER_MESSAGES } from "../../constants/messages";
import { env } from "../../config/env";
import { AwsUploadService } from "../../commanService/AWS/awsUpload.service";
import { extractTextFromPdf } from "../../utils/pdf/extractTextFromPdf";
import { GeminiService } from "../../commanService/AI/GeminiService";
// import { generateResultPdf } from "../../utils/pdf/generateResultPdf";
import { GeminiReportParser } from "../../utils/pdf";
import { ExtractSubDocumentDTO, ExtractSummaryInput, UpdatePatientDetailsDTO } from "../../Interface/Documents/document.dto";
import { parsePatientSummary } from "../../utils/pdf/extractPatientDetail";
import { HtmlReportBuilder } from "../../utils/pdf/HtmlReportBuilder";
import { ChromiumPdfRenderer } from "../../utils/pdf/ChromiumPdfRenderer";
import { DocumentStatus } from "../../enums/DocumentStatus";
import { normalizePatientGender } from "../../utils/gender/normalizePatientGender";
import {
  normalizePatientString,
  normalizePatientAge
} from "../../utils/patient/normalizePatientFields";
import { SourceDocument } from "../../Interface/Documents/listDocumentLogs.dto";
import { documentCache } from "../../commanService/cache/documentCache";
import { GetExtractedTextFromCacheDTO } from "../../Interface/Documents/document.dto";
import { IdentityExtractionService } from "../../commanService/ExtractionPipeline/IdentityExtractionService";
import { ResidentCaseMatchingService } from "../../commanService/MatchingPipeline/ResidentCaseMatchingService";
import { ResidentCaseMergeService } from "../../commanService/MatchingPipeline/ResidentCaseMergeService";
import { generateDocId } from "../../utils/generateDocId";
import { randomUUID } from "crypto";
import { PendingUploadRepository } from "./DocumentsRepository";
import { ExtractedSignals }
  from "../../Interface/ExtractionPipeline/IExtractedSignals";
import { isStrongIdentity }
  from "../../utils/identityStrength";
import { MatchDecision }
  from "../../enums/MatchDecision";

export class DocumentService {
  private repo: DocumentRepository;

  private pendingRepo =
    new PendingUploadRepository();

  private extractionService =
    new IdentityExtractionService();

  private matchingService =
    new ResidentCaseMatchingService();

  private mergeService =
    new ResidentCaseMergeService();
  constructor() {
    this.repo = new DocumentRepository();
  }

  private async buildCandidatePreview(
    candidates: any[]
  ) {

    if (!candidates.length) return [];

    const docIds =
      candidates.map(c => c.docId);

    const cases =
      await this.repo.findCasesByDocIds(docIds);

    return cases.map(doc => ({

      docId: doc.docId,

      patientName:
        doc.demographics?.patientName ?? null,

      dob:
        doc.demographics?.dob ?? null,

      gender:
        doc.demographics?.gender ?? null,

      facility:
        doc.identifiers?.[0]?.facilityName ?? null,

      mrn:
        doc.identifiers?.[0]?.value ?? null
    }));
  };

  async uploadDocuments(input: {
    nurseId: string;
    documents: UploadedFile[];
  }) {

    const { nurseId, documents } = input;

    if (!documents?.length) {

      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.DOCUMENT_REQUIRED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    if (!Types.ObjectId.isValid(nurseId)) {

      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const nurseObjectId =
      new Types.ObjectId(nurseId);

    const expiresAt = new Date();
    expiresAt.setHours(
      expiresAt.getHours() + 24
    );

    const results = [];

    for (const file of documents) {

      if (file.mimetype !== "application/pdf") {

        return ServiceResponse.failure(
          DOCUMENT_MESSAGES.ONLY_PDF_ALLOWED,
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      /**
       * STEP 1 — Extract text
       */

      const extractedText =
        await extractTextFromPdf(file.data);

      /**
       * STEP 2 — Extract identity signals
       */

      const signals =
        await this.extractionService
          .extractSignals(extractedText);

      /**
       * STEP 3 — Upload file to S3
       */

      const uploadResult =
        await AwsUploadService.uploadFile({

          data: file.data,
          mimetype: file.mimetype,
          originalName: file.name
        });

      /**
       * STEP 4 — Generate preview URL
       */

      const signedUrl =
        await AwsUploadService.getSignedUrl(
          uploadResult.fileUrl
        );

      const sourceDocument = {
        fileName:
          uploadResult.storedFileName,
        s3Key:
          uploadResult.fileUrl,
        sizeInKB:
          Number(
            (file.size / 1024).toFixed(2)
          ),
        uploadedAt:
          new Date(),
        extractedSignals:
          signals
      };

      /**
       * STEP 5 — Run matching engine
       */

      const matchResult =
        await this.matchingService
          .findBestMatch({

            nurseId,
            signals
          });

      /**
       * STEP 6 — AUTO MATCH
       */

      if (matchResult.decision === "AUTO_MATCH") {

        const mergedCase =
          await this.mergeService
            .autoMergeIntoExistingCase({

              docId:
                matchResult.bestMatch!.docId,

              nurseId,

              signals,

              sourceDocument,

              matchedFields:
                matchResult.bestMatch!
                  .matchedFields
            });

        results.push({
          decision: "AUTO_MATCH",
          docId:
            mergedCase.docId,
          documentId:
            mergedCase._id,
          fileName:
            sourceDocument.fileName,
          url:
            signedUrl,
          sizeInKB:
            sourceDocument.sizeInKB
        });

        continue;
      }

      /**
       * STEP 7 — PARTIAL MATCH
       */

      if (
        matchResult.decision ===
        MatchDecision.PARTIAL_MATCH
      ) {

        const uploadId =
          crypto.randomUUID();
        await this.pendingRepo.create({
          uploadId,
          nurseId:
            nurseObjectId,
          fileName:
            sourceDocument.fileName,
          s3Key:
            sourceDocument.s3Key,
          sizeInKB:
            sourceDocument.sizeInKB,
          extractedSignals:
            signals,
          decision:
            MatchDecision.PARTIAL_MATCH,
          candidates:
            matchResult.candidates ?? [],
          expiresAt
        });

        results.push({
          decision: MatchDecision.PARTIAL_MATCH,
          uploadId,
          fileName: sourceDocument.fileName,
          url: signedUrl,
          extractedSignals: signals,
          possibleMatches: await this.buildCandidatePreview(matchResult.candidates ?? [])
        });

        continue;
      }


      /**
       * STEP 8 — NO MATCH
       */

      if (
        matchResult.decision ===
        MatchDecision.NO_MATCH
      ) {

        const strongIdentity =
          isStrongIdentity(signals);

        /**
         * STRONG IDENTITY
         * create provisional case automatically
         */

        if (strongIdentity) {

          const mergedCase =
            await this.mergeService
              .createNewCase({
                docId:
                  generateDocId(),
                nurseId,
                signals,
                sourceDocument,
                aiPromptVersion:
                  env.AI_PDPM_PROMPT_VERSION,
                expiresAt
              });

          results.push({
            decision:
              MatchDecision.AUTO_CREATED_CASE,
            docId:
              mergedCase.docId,
            documentId:
              mergedCase._id,
            fileName:
              sourceDocument.fileName,
            url:
              signedUrl,
            sizeInKB:
              sourceDocument.sizeInKB,
            reason:
              "Case created automatically using strong identity signals"
          });

          continue;
        }


        /**
         * WEAK IDENTITY
         * store pending upload
         */

        const uploadId =
          crypto.randomUUID();
        await this.pendingRepo.create({
          uploadId,
          nurseId:
            nurseObjectId,
          fileName:
            sourceDocument.fileName,
          s3Key:
            sourceDocument.s3Key,
          sizeInKB:
            sourceDocument.sizeInKB,
          extractedSignals:
            signals,
          decision:
            MatchDecision.NO_MATCH,
          candidates: [],
          expiresAt
        });

        results.push({
          decision:
            MatchDecision.NO_MATCH,
          uploadId,
          fileName:
            sourceDocument.fileName,
          url:
            signedUrl,
          extractedSignals:
            signals
        });

        continue;
      }
    }

    return ServiceResponse.success(

      DOCUMENT_MESSAGES.UPLOAD_SUCCESS,

      results,

      StatusCodes.CREATED
    );
  };

  async confirmUpload(input: {

    uploadId: string;

    action: "MERGE" | "CREATE_NEW" | "REJECT";

    nurseId: string;

    targetDocId?: string;

  }) {

    const { uploadId, action, nurseId, targetDocId } = input;

    if (!Types.ObjectId.isValid(nurseId)) {

      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const nurseObjectId =
      new Types.ObjectId(nurseId);

    const pendingUpload =
      await this.pendingRepo.findByUploadId(
        uploadId,
        nurseObjectId
      );

    if (!pendingUpload) {

      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.PENDING_UPLOAD_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    /**
     * REJECT FLOW
     */

    if (action === "REJECT") {

      await AwsUploadService.deleteFile(
        pendingUpload.s3Key
      );

      await this.pendingRepo.delete(
        uploadId,
        nurseObjectId
      );

      return ServiceResponse.success(
        DOCUMENT_MESSAGES.UPLOAD_REJECTED,
        null,
        StatusCodes.OK
      );
    }

    /**
     * prepare document payload
     */

    const sourceDocument = {

      fileName:
        pendingUpload.fileName,

      s3Key:
        pendingUpload.s3Key,

      sizeInKB:
        pendingUpload.sizeInKB,

      uploadedAt:
        new Date(),

      extractedSignals:
        pendingUpload.extractedSignals
    };

    let mergedCase;

    /**
     * MERGE FLOW
     */

    if (action === "MERGE") {

      if (!targetDocId) {

        return ServiceResponse.failure(
          DOCUMENT_MESSAGES.TARGET_DOC_ID_REQUIRED,
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      const selectedCandidate =
        pendingUpload.candidates?.find(
          (candidate: any) =>
            candidate.docId === targetDocId
        );

      if (!selectedCandidate) {

        return ServiceResponse.failure(
          DOCUMENT_MESSAGES.INVALID_MERGE_TARGET,
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      mergedCase =
        await this.mergeService
          .autoMergeIntoExistingCase({

            docId: targetDocId,

            nurseId,

            signals:
              pendingUpload.extractedSignals as ExtractedSignals,

            sourceDocument,

            matchedFields:
              selectedCandidate.matchedFields
          });
    }

    /**
     * CREATE NEW FLOW
     */

    if (action === "CREATE_NEW") {

      const expiresAt = new Date();

      expiresAt.setDate(
        expiresAt.getDate() + 30
      );

      mergedCase =
        await this.mergeService
          .createNewCase({

            docId: generateDocId(),

            nurseId,

            signals:
              pendingUpload.extractedSignals,

            sourceDocument,

            aiPromptVersion:
              env.AI_PDPM_PROMPT_VERSION,

            expiresAt
          });
    }

    /**
     * cleanup pending upload
     */

    await this.pendingRepo.delete(
      uploadId,
      nurseObjectId
    );

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.CREATED_SUCCESSFULLY,
      mergedCase,
      StatusCodes.CREATED
    );
  };


  async extractText(input: ExtractSubDocumentDTO) {
    const { documentId, subDocumentId, nurseId } = input;

    const document = await this.repo.findById(documentId);
    if (!document) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (document.nurseId.toString() !== nurseId) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.FORBIDDEN,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const source = document.sourceDocuments.find(
      (doc: { _id: Types.ObjectId }) =>
        doc._id.toString() === subDocumentId
    );

    if (!source?.s3Key) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.SOURCE_MISSING,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    // Generate signed URL from S3 key
    const signedUrl =
      await AwsUploadService.getSignedUrl(source.s3Key);

    if (!signedUrl) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.SOURCE_MISSING,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    // Download PDF using signed URL
    const pdfBuffer = await axios
      .get<ArrayBuffer>(signedUrl, { responseType: "arraybuffer" })
      .then(res => Buffer.from(res.data));

    // Extract text
    const extractedText = await extractTextFromPdf(pdfBuffer);

    if (!extractedText) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.EXTRACTION_FAILED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    //  Store in cache using subDocumentId
    documentCache.set(subDocumentId, extractedText);

    // -------- PATIENT EXTRACTION --------

    const summary = parsePatientSummary(
      extractedText,
      source.s3Key,
      document._id.toString()
    );

    const sanitizedSummary = {
      patientName: normalizePatientString(summary.patientName),
      patientGender: normalizePatientGender(summary.patientGender),
      patientDOB: normalizePatientString(summary.patientDOB),
      patientAge: normalizePatientAge(summary.patientAge)
    };

    // Check if patient already exists
    const existingPatient =
      await this.repo.findDemographics(
        new Types.ObjectId(documentId)
      );

    const shouldUpdate =
      !existingPatient?.demographics?.patientName &&
      !existingPatient?.demographics?.gender &&
      !existingPatient?.demographics?.dob;

    if (shouldUpdate) {
      await this.repo.updatePatientDetails(
        new Types.ObjectId(documentId),
        sanitizedSummary
      );
    }

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.TEXT_EXTRACTED,
      {
        extractedText,
        patientSummary: sanitizedSummary
      },
      StatusCodes.OK
    );
  };

  async extractSummary(input: { documentId: string; nurseId: string }) {
    const { documentId, nurseId } = input;

    const document = await this.repo.findById(documentId);
    if (!document) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    // ownership check
    if (document.nurseId.toString() !== nurseId) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.FORBIDDEN,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const source = document.sourceDocuments[0];
    if (!source?.s3Key) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.SOURCE_MISSING,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    // download PDF
    const pdfBuffer = await axios
      .get<ArrayBuffer>(source.s3Key, { responseType: "arraybuffer" })
      .then(res => Buffer.from(res.data));

    // extract text
    const extractedText = await extractTextFromPdf(pdfBuffer);
    if (!extractedText) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.EXTRACTION_FAILED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }


    const summary = parsePatientSummary(
      extractedText,
      source.s3Key,
      document._id.toString()
    );
    await this.repo.updatePatientDetails(
      document._id,
      {
        patientName: normalizePatientString(summary.patientName),
        patientGender: normalizePatientGender(summary.patientGender),
        patientDOB: normalizePatientString(summary.patientDOB),
        patientAge: normalizePatientAge(summary.patientAge)
      }
    );
    const sanitizedSummary = {
      ...summary,
      patientName: normalizePatientString(summary.patientName),
      patientGender: normalizePatientGender(summary.patientGender),
      patientDOB: normalizePatientString(summary.patientDOB),
      patientAge: normalizePatientAge(summary.patientAge)
    };
    return ServiceResponse.success(
      DOCUMENT_MESSAGES.SUMMARY_EXTRACTED,
      sanitizedSummary,
      StatusCodes.OK
    );
  }

  // private helpers for extract text and save patient details in db 
  private async getOwnedDocumentOrThrow(
    documentId: string,
    nurseId: string
  ) {
    const document = await this.repo.findById(documentId);
    if (!document) {
      throw {
        message: DOCUMENT_MESSAGES.NOT_FOUND,
        status: StatusCodes.NOT_FOUND
      };
    }

    if (document.nurseId.toString() !== nurseId) {
      throw {
        message: DOCUMENT_MESSAGES.FORBIDDEN,
        status: StatusCodes.FORBIDDEN
      };
    }

    return document;
  };

  private async downloadSourcePdf(document: any): Promise<Buffer> {
    const source = document.sourceDocuments[0];
    if (!source?.s3Key) {
      throw {
        message: DOCUMENT_MESSAGES.SOURCE_MISSING,
        status: StatusCodes.BAD_REQUEST
      };
    }

    const pdfBuffer = await axios
      .get<ArrayBuffer>(source.s3Key, { responseType: "arraybuffer" })
      .then(res => Buffer.from(res.data));

    return pdfBuffer;
  };

  private async extractTextFromDocument(
    document: any
  ): Promise<string> {
    const pdfBuffer = await this.downloadSourcePdf(document);
    const extractedText = await extractTextFromPdf(pdfBuffer);

    if (!extractedText || extractedText.trim().length === 0) {
      throw {
        message: DOCUMENT_MESSAGES.EXTRACTION_FAILED,
        status: StatusCodes.BAD_REQUEST
      };
    }

    return extractedText;
  };

  private async extractAndPersistPatientDetails(
    document: any,
    extractedText: string
  ) {
    const summary = parsePatientSummary(
      extractedText,
      document.sourceDocuments[0].s3Key,
      document._id.toString()
    );

    const normalized = {
      patientName: normalizePatientString(summary.patientName),
      patientGender: normalizePatientGender(summary.patientGender),
      patientDOB: normalizePatientString(summary.patientDOB),
      patientAge: normalizePatientAge(summary.patientAge)
    };

    await this.repo.updatePatientDetails(
      document._id,
      normalized
    );

    return normalized;
  };

  // old fucntion with manuall parsing
  // async generateReport(params: {
  //   documentId: string;
  //   subDocumentIds: string[];
  //   nurseId: string;
  // }) {

  //   const { documentId, subDocumentIds, nurseId } = params;

  //   try {

  //     const document =
  //       await this.getOwnedDocumentOrThrow(
  //         documentId,
  //         nurseId
  //       );

  //     // Validate subDocumentIds belong to parent
  //     const validSubDocs = document.sourceDocuments
  //       .filter((doc: { _id: Types.ObjectId }) =>
  //         subDocumentIds.includes(doc._id.toString())
  //       );

  //     if (validSubDocs.length !== subDocumentIds.length) {
  //       return ServiceResponse.failure(
  //         DOCUMENT_MESSAGES.NOT_FOUND,
  //         null,
  //         StatusCodes.BAD_REQUEST
  //       );
  //     }

  //     let combinedExtractedText = "";

  //     for (const subId of subDocumentIds) {

  //       const cachedText =
  //         documentCache.get(subId);

  //       if (!cachedText) {
  //         return ServiceResponse.failure(
  //           DOCUMENT_MESSAGES.EXTRACTION_FAILED,
  //           null,
  //           StatusCodes.BAD_REQUEST
  //         );
  //       }

  //       combinedExtractedText += `\n\n${cachedText}`;
  //     }

  //     // -------- GEMINI --------

  //     const markdownReport =
  //       await GeminiService.generateFinalReport({
  //         extractedText: combinedExtractedText
  //       });
  //    console.log("Generated Gemini Markdown Report:", markdownReport);
  //     const parsedReport =
  //       GeminiReportParser.parse(markdownReport);

  //     const patientName =
  //       document.patientName &&
  //         document.patientName.trim().length > 0
  //         ? document.patientName
  //         : "Unknown Patient";

  //     const html = HtmlReportBuilder.build({
  //       report: parsedReport,
  //       patientName
  //     });

  //     const pdfBuffer =
  //       await ChromiumPdfRenderer.render(html);

  //     const upload =
  //       await AwsUploadService.uploadFile({
  //         data: pdfBuffer,
  //         mimetype: "application/pdf",
  //         originalName: `pdpm-report-${documentId}.pdf`
  //       });

  //     await this.repo.saveResultPdf(
  //       new Types.ObjectId(documentId),
  //       {
  //         s3Key: upload.fileUrl,
  //         generatedAt: new Date()
  //       }
  //     );

  //     await this.repo.updateStatus(
  //       new Types.ObjectId(documentId),
  //       DocumentStatus.COMPLETE
  //     );

  //     return ServiceResponse.success(
  //       DOCUMENT_MESSAGES.REPORT_GENERATED,
  //       {
  //         reportPdfUrl: upload.fileUrl
  //       },
  //       StatusCodes.OK
  //     );

  //   } catch (err: unknown) {

  //     console.error("Gemini report generation error:", err);

  //     await this.repo.markFailed(
  //       new Types.ObjectId(documentId),
  //       err instanceof Error
  //         ? err.message
  //         : "AI_PROCESSING_FAILED"
  //     );

  //     return ServiceResponse.failure(
  //       DOCUMENT_MESSAGES.REPORT_FAILED,
  //       null,
  //       StatusCodes.INTERNAL_SERVER_ERROR
  //     );
  //   }
  // };

  async generateReport(params: {
    documentId: string;
    subDocumentIds: string[];
    nurseId: string;
  }) {

    const { documentId, subDocumentIds, nurseId } = params;

    try {

      const document =
        await this.getOwnedDocumentOrThrow(
          documentId,
          nurseId
        );

      // Validate subDocumentIds belong to parent
      const validSubDocs = document.sourceDocuments
        .filter((doc: { _id: Types.ObjectId }) =>
          subDocumentIds.includes(doc._id.toString())
        );

      if (validSubDocs.length !== subDocumentIds.length) {
        return ServiceResponse.failure(
          DOCUMENT_MESSAGES.NOT_FOUND,
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      let combinedExtractedText = "";

      for (const subId of subDocumentIds) {

        const cachedText = documentCache.get(subId);

        if (!cachedText) {
          return ServiceResponse.failure(
            DOCUMENT_MESSAGES.EXTRACTION_FAILED,
            null,
            StatusCodes.BAD_REQUEST
          );
        }

        combinedExtractedText += `\n\n${cachedText}`;
      }

      // -------- GEMINI --------

      const markdownReport =
        await GeminiService.generateFinalReport({
          extractedText: combinedExtractedText
        });

      console.log("Generated Gemini Markdown Report:", markdownReport);

      const patientName =
        document.demographics?.patientName?.trim() ?? "";

      // Build HTML directly from markdown
      const html = HtmlReportBuilder.build({
        rawMarkdown: markdownReport,
        patientName
      });

      const pdfBuffer =
        await ChromiumPdfRenderer.render(html);

      const upload =
        await AwsUploadService.uploadFile({
          data: pdfBuffer,
          mimetype: "application/pdf",
          originalName: `pdpm-report-${documentId}.pdf`
        });

      await this.repo.saveResultPdf(
        new Types.ObjectId(documentId),
        {
          s3Key: upload.fileUrl,
          generatedAt: new Date()
        }
      );

      await this.repo.updateStatus(
        new Types.ObjectId(documentId),
        DocumentStatus.COMPLETE
      );

      // Generate signed URL for response
      const signedUrl =
        await AwsUploadService.getSignedUrl(upload.fileUrl);

      return ServiceResponse.success(
        DOCUMENT_MESSAGES.REPORT_GENERATED,
        {
          reportPdfUrl: signedUrl ?? upload.fileUrl
        },
        StatusCodes.OK
      );

    } catch (err: unknown) {

      console.error("Gemini report generation error:", err);

      await this.repo.markFailed(
        new Types.ObjectId(documentId),
        err instanceof Error
          ? err.message
          : "AI_PROCESSING_FAILED"
      );

      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.REPORT_FAILED,
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  };

  async getDocumentCountByNurseId(nurseId: string) {
    if (!Types.ObjectId.isValid(nurseId)) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.INVALID_NURSE_ID,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const count = await this.repo.countByNurseId(
      new Types.ObjectId(nurseId)
    );

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.COUNT_FETCHED_SUCCESSFULLY,
      { count },
      StatusCodes.OK
    );
  };

  async getSystemDocumentCountByStatus() {
    const counts = await this.repo.countDocumentsByStatus();

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.COUNT_FETCHED_SUCCESSFULLY,
      counts,
      StatusCodes.OK
    );
  };

  async updatePatientDetails(input: UpdatePatientDetailsDTO) {
    const {
      documentId,
      nurseId,
      patientName,
      patientGender,
      patientDOB,
      patientAge
    } = input;

    const document = await this.repo.findById(documentId);

    if (!document) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    // ownership check
    if (String(document.nurseId) !== nurseId) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.FORBIDDEN,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const updatePayload: Record<string, unknown> = {};

    // Update patient name + normalizedName together
    if (patientName !== undefined) {
      updatePayload["demographics.patientName"] = patientName;

      updatePayload["demographics.normalizedName"] =
        normalizePatientString(patientName);
    }

    // Update gender
    if (patientGender !== undefined) {
      updatePayload["demographics.gender"] = patientGender;
    }

    // Update DOB
    if (patientDOB !== undefined) {
      updatePayload["demographics.dob"] = patientDOB;
    }

    // patientAge intentionally ignored (schema removed)
    // kept in DTO only for backward compatibility

    if (!Object.keys(updatePayload).length) {
      return ServiceResponse.success(
        DOCUMENT_MESSAGES.PATIENT_DETAILS_UPDATED,
        null,
        StatusCodes.OK
      );
    }

    await this.repo.updateById(
      new Types.ObjectId(documentId),
      updatePayload
    );

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.PATIENT_DETAILS_UPDATED,
      null,
      StatusCodes.OK
    );
  };
  async deleteSubDocument(params: {
    subDocumentId: string;
    nurseId: string;
  }) {

    const { subDocumentId, nurseId } = params;

    const subIdObj = new Types.ObjectId(subDocumentId);

    const document =
      await this.repo.findBySubDocumentId(subIdObj);

    if (!document) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (document.nurseId.toString() !== nurseId) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.FORBIDDEN,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const targetSubDoc = document.sourceDocuments.find(
      (doc: { _id: Types.ObjectId }) =>
        doc._id.toString() === subDocumentId
    );

    if (!targetSubDoc) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    // Delete S3 file for that sub document
    await AwsUploadService.deleteFile(targetSubDoc.s3Key);

    // If only one subDocument → delete whole document
    if (document.sourceDocuments.length === 1) {

      // Delete generated report if exists
      if (document.resultPdf?.s3Key) {
        await AwsUploadService.deleteFile(document.resultPdf.s3Key);
      }

      await this.repo.deleteById(
        new Types.ObjectId(document._id)
      );

    } else {
      // Remove only that subDocument
      await this.repo.removeSubDocument(
        new Types.ObjectId(document._id),
        subIdObj
      );
    }

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.DELETED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async listDocuments(params: {
    nurseId: string;
    status?: DocumentStatus;
    page: number;
    limit: number;
  }) {
    const { nurseId, status, page, limit } = params;

    const skip = (page - 1) * limit;

    const { documents, total } = await this.repo.findByNurseId(
      nurseId,
      status,
      skip,
      limit
    );

    const mappedDocuments = documents.map((doc) => {

      const mrnIdentifier = doc.identifiers?.find(
        (identifier) => identifier.type === "MRN"
      );

      return {
        docId: doc.docId ?? null,

        documentId: doc._id,

        mrn: mrnIdentifier?.value ?? null,

        status: doc.status,

        patient: {
          name: doc.demographics?.patientName ?? null,
          gender: doc.demographics?.gender ?? null,
          dob: doc.demographics?.dob ?? null,
          age: null // schema no longer stores age — preserved for API compatibility
        },

        sourceDocuments: doc.sourceDocuments.map((src) => ({
          _id: src._id?.toString(),
          fileName: src.fileName,
          url: src.s3Key,
          sizeInKB: src.sizeInKB ?? null,
          uploadedAt: src.uploadedAt
        })),

        resultDocument: doc.resultPdf?.s3Key
          ? {
            url: doc.resultPdf.s3Key,
            generatedAt: doc.resultPdf.generatedAt
          }
          : null,

        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt
      };
    });

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.LIST_FETCHED_SUCCESSFULLY,
      {
        data: mappedDocuments,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      },
      StatusCodes.OK
    );
  };

  // async getDocumentById(input: {
  //   documentId: string;
  //   nurseId: string;
  // }) {
  //   const { documentId, nurseId } = input;

  //   if (!Types.ObjectId.isValid(documentId)) {
  //     return ServiceResponse.failure(
  //       DOCUMENT_MESSAGES.NOT_FOUND,
  //       null,
  //       StatusCodes.NOT_FOUND
  //     );
  //   }

  //   const document = await this.repo.findById(documentId);

  //   if (!document) {
  //     return ServiceResponse.failure(
  //       DOCUMENT_MESSAGES.NOT_FOUND,
  //       null,
  //       StatusCodes.NOT_FOUND
  //     );
  //   }

  //   // Ownership check
  //   if (document.nurseId.toString() !== nurseId) {
  //     return ServiceResponse.failure(
  //       DOCUMENT_MESSAGES.FORBIDDEN,
  //       null,
  //       StatusCodes.FORBIDDEN
  //     );
  //   }

  //   const response = {
  //     _id: document._id,
  //     docId: document.docId,
  //     nurseId: document.nurseId,

  //     sourceDocuments: document.sourceDocuments.map((src) => ({
  //       _id: src._id,
  //       fileName: src.fileName,
  //       url: src.s3Key,
  //       sizeInKB: src.sizeInKB ?? null,
  //       uploadedAt: src.uploadedAt
  //     })),

  //     status: document.status,
  //     aiPromptVersion: document.aiPromptVersion,

  //     patient: {
  //       name: document.patientName,
  //       gender: document.patientGender,
  //       dob: document.patientDOB,
  //       age: document.patientAge
  //     },

  //     resultDocument: document.resultPdf?.s3Key
  //       ? {
  //         url: document.resultPdf.s3Key,
  //         generatedAt: document.resultPdf.generatedAt
  //       }
  //       : null,

  //     expiresAt: document.expiresAt,
  //     createdAt: document.createdAt,
  //     updatedAt: document.updatedAt
  //   };

  //   return ServiceResponse.success(
  //     DOCUMENT_MESSAGES.FETCH_SUCCESSFULLY,
  //     response,
  //     StatusCodes.OK
  //   );
  // };


  async getDocumentById(input: {
    documentId: string;
    nurseId: string;
  }) {
    const { documentId, nurseId } = input;

    if (!Types.ObjectId.isValid(documentId)) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    const document = await this.repo.findById(documentId);

    if (!document) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    // Ownership check
    if (String(document.nurseId) !== nurseId) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.FORBIDDEN,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    // Extract MRN from identifiers[]
    const mrnIdentifier = document.identifiers?.find(
      (identifier) => identifier.type === "MRN"
    );

    const sourceDocuments = await Promise.all(
      document.sourceDocuments.map(async (src) => {
        const signedUrl =
          await AwsUploadService.getSignedUrl(src.s3Key);

        return {
          _id: src._id,
          fileName: src.fileName,
          url: signedUrl ?? src.s3Key,
          sizeInKB: src.sizeInKB ?? null,
          uploadedAt: src.uploadedAt
        };
      })
    );

    const response = {
      _id: document._id,

      docId: document.docId,

      nurseId: document.nurseId,

      mrn: mrnIdentifier?.value ?? null,

      sourceDocuments,

      status: document.status,

      aiPromptVersion: document.aiPromptVersion,

      patient: {
        name: document.demographics?.patientName ?? null,
        gender: document.demographics?.gender ?? null,
        dob: document.demographics?.dob ?? null,
        age: null // preserved for backward compatibility
      },

      resultDocument: document.resultPdf?.s3Key
        ? {
          url: document.resultPdf.s3Key,
          generatedAt: document.resultPdf.generatedAt
        }
        : null,

      expiresAt: document.expiresAt,

      createdAt: document.createdAt,

      updatedAt: document.updatedAt
    };

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.FETCH_SUCCESSFULLY,
      response,
      StatusCodes.OK
    );
  };

  async listAdminDocumentLogs(params: {
    adminId?: string;
    status?: DocumentStatus;
    search?: string;
    startDate?: string;
    endDate?: string;
    page: number;
    limit: number;
  }) {
    const { adminId, page, limit } = params;

    if (!adminId || !Types.ObjectId.isValid(adminId)) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.FORBIDDEN,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const skip = (page - 1) * limit;

    const { logs, total } =
      await this.repo.listAdminDocumentLogsPaginated({
        adminId: new Types.ObjectId(adminId),
        status: params.status,
        search: params.search,
        startDate: params.startDate,
        endDate: params.endDate,
        skip,
        limit
      });

    const response = await Promise.all(
      logs.map(async (log) => {

        let resultSignedUrl: string | null = null;

        if (
          log.status === DocumentStatus.COMPLETE &&
          log.resultPdf?.s3Key
        ) {
          resultSignedUrl =
            await AwsUploadService.getSignedUrl(
              log.resultPdf.s3Key
            );
        }

        const sourceDocuments = await Promise.all(
          (log.sourceDocuments ?? []).map(async (doc: any) => {

            let signedUrl: string | null = null;

            if (doc.s3Key) {
              signedUrl =
                await AwsUploadService.getSignedUrl(doc.s3Key);
            }

            return {
              ...doc,
              s3Key: signedUrl
            };
          })
        );

        return {
          nurseId: log.nurseId,
          nurseName: log.nurseName,

          sourceDocuments,

          resultDocument: resultSignedUrl
            ? {
              url: resultSignedUrl,
              generatedAt: log.resultPdf.generatedAt
            }
            : null,

          status: log.status,
          patientName: log.patientName ?? null,
          createdAt: log.createdAt
        };
      })
    );

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.LIST_FETCHED_SUCCESSFULLY,
      {
        data: response,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      },
      StatusCodes.OK
    );
  };

  async getExtractedTextFromCache(
    input: GetExtractedTextFromCacheDTO
  ) {
    const { documentIds } = input;

    const result: Record<string, string | null> = {};

    for (const id of documentIds) {
      const cached = documentCache.get(id);
      result[id] = cached ?? null;
    }

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.TEXT_EXTRACTED,
      result,
      StatusCodes.OK
    );
  };

  async deleteEntireDocument(params: {
    documentId: string;
    nurseId: string;
  }) {
    const { documentId, nurseId } = params;

    if (!Types.ObjectId.isValid(documentId)) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    const document = await this.repo.findById(documentId);

    if (!document) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    // Ownership check
    if (document.nurseId.toString() !== nurseId) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.FORBIDDEN,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    // Delete all source documents from S3
    for (const src of document.sourceDocuments) {
      await AwsUploadService.deleteFile(src.s3Key);
    }

    // Delete result PDF if exists
    if (document.resultPdf?.s3Key) {
      await AwsUploadService.deleteFile(document.resultPdf.s3Key);
    }

    await this.repo.deleteById(
      new Types.ObjectId(documentId)
    );

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.DELETED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async getSignedUrl(s3Key: string) {

    const signedUrl =
      await AwsUploadService.getSignedUrl(s3Key);

    if (!signedUrl) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.FETCH_SUCCESSFULLY,
      { url: signedUrl },
      StatusCodes.OK
    );
  };

  async downloadDocument(s3Key: string) {

    const buffer =
      await AwsUploadService.getFileBuffer(s3Key);

    if (!buffer) {
      return ServiceResponse.failure(
        DOCUMENT_MESSAGES.NOT_FOUND,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    return ServiceResponse.success(
      DOCUMENT_MESSAGES.FETCH_SUCCESSFULLY,
      { buffer },
      StatusCodes.OK
    );
  };

}
