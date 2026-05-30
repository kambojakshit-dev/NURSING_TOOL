import { DocumentModel } from "../../models/Documents";
import { ExtractedSignals } from "../../Interface/ExtractionPipeline/IExtractedSignals";

import { NameNormalizer } from "../NormalizationAfterExtraction/NameNormalizer";
import { DateNormalizer } from "../NormalizationAfterExtraction/DateNormalizer";
import { FacilityNormalizer } from "../NormalizationAfterExtraction/FacilityNormalizer";
import { IdentityFingerprintService } from "../NormalizationAfterExtraction/IdentityFingerprintService";

import { CaseAuditLogService } from "../Audit/CaseAuditLogService";


export class ResidentCaseMergeService {

  private nameNormalizer = new NameNormalizer();

  private dateNormalizer = new DateNormalizer();

  private facilityNormalizer = new FacilityNormalizer();

  private fingerprintService =
    new IdentityFingerprintService();

  private auditLogService =
    new CaseAuditLogService();

  private invalidateExistingReport(existingCase: any) {

    if (existingCase.resultPdf) {

      existingCase.status = "DRAFT";

      existingCase.resultPdf = undefined;

      existingCase.failureReason = undefined;

      this.auditLogService.logReportInvalidated(
        existingCase,
        existingCase.nurseId
      );
    }
  }
  /**
   * AUTO MERGE into existing case
   */
  async autoMergeIntoExistingCase(params: {
    docId: string;
    nurseId: string;
    signals: ExtractedSignals;
    sourceDocument: any;
    matchedFields: string[];
  }) {
    const {
      docId,
      nurseId,
      signals,
      sourceDocument,
      matchedFields
    } = params;

    const existingCase =
      await DocumentModel.findOne({
        docId,
        nurseId
      });

    if (!existingCase) {
      throw new Error("CASE_NOT_FOUND_FOR_AUTO_MERGE");
    }

    this.attachSourceDocument(
      existingCase,
      sourceDocument
    );
    this.invalidateExistingReport(existingCase);
    this.mergeIdentifiers(
      existingCase,
      signals,
      nurseId
    );

    this.mergeDemographics(
      existingCase,
      signals
    );

    this.updateFingerprint(existingCase);

    this.auditLogService.logAutoMerge(
      existingCase,
      nurseId,
      matchedFields
    );

    await existingCase.save();

    return existingCase;
  }


  /**
   * MANUAL MERGE after nurse confirmation
   */
  async manualMergeIntoExistingCase(params: {

    docId: string;

    nurseId: string;

    signals: ExtractedSignals;

    sourceDocument: any;

  }) {

    const {
      docId,
      nurseId,
      signals,
      sourceDocument
    } = params;

    const existingCase =
      await DocumentModel.findOne({
        docId,
        nurseId
      });

    if (!existingCase) {
      throw new Error("CASE_NOT_FOUND_FOR_MANUAL_MERGE");
    }

    this.attachSourceDocument(
      existingCase,
      sourceDocument
    );
    this.invalidateExistingReport(existingCase);
    this.mergeIdentifiers(
      existingCase,
      signals,
      nurseId
    );

    this.mergeDemographics(
      existingCase,
      signals
    );

    this.updateFingerprint(existingCase);

    this.auditLogService.logManualMerge(
      existingCase,
      nurseId
    );

    await existingCase.save();

    return existingCase;
  }


  /**
   * CREATE NEW CASE when no match found
   */
  async createNewCase(params: {
    docId: string;
    nurseId: string;
    signals: ExtractedSignals;
    sourceDocument: any;
    aiPromptVersion: string;
    expiresAt: Date;

  }) {

    const {
      docId,
      nurseId,
      signals,
      sourceDocument,
      aiPromptVersion,
      expiresAt
    } = params;

    const newCase =
      new DocumentModel({
        docId,
        nurseId,
        demographics: {
          patientName:
            signals.patientName,
          normalizedName:
            signals.normalizedName,
          dob:
            signals.dob,
          gender:
            signals.gender
        },
        identifiers: [],
        sourceDocuments: [
          sourceDocument
        ],
        aiPromptVersion,
        expiresAt
      });

    this.mergeIdentifiers(
      newCase,
      signals,
      nurseId
    );

    this.updateFingerprint(newCase);

    this.auditLogService.logCaseCreated(
      newCase,
      nurseId
    );

    await newCase.save();

    return newCase;
  }


  /**
   * Attach uploaded document
   */
  private attachSourceDocument(

    existingCase: any,

    sourceDocument: any

  ) {

    existingCase.sourceDocuments.push(
      sourceDocument
    );

    this.auditLogService.logDocumentAdded(
      existingCase,
      existingCase.nurseId,
      sourceDocument.fileName
    );
  }


  /**
   * Merge MRN + facility identifiers
   */
  private mergeIdentifiers(

    existingCase: any,

    signals: ExtractedSignals,

    nurseId: string

  ) {

    if (!signals.mrn) return;

    const facilityNormalized =
      this.facilityNormalizer.normalize(
        signals.facility
      );

    const alreadyExists =
      existingCase.identifiers.some(
        (id: any) =>
          id.value === signals.mrn
      );

    if (alreadyExists) return;

    existingCase.identifiers.push({

      type: "MRN",

      value: signals.mrn,

      facilityName: signals.facility,

      facilityNormalized,

      addedBy: nurseId
    });

    this.auditLogService.logIdentifierAdded(
      existingCase,
      nurseId,
      signals.mrn
    );
  }


  /**
   * Upgrade demographics if stronger signals arrive
   */
  private mergeDemographics(

    existingCase: any,

    signals: ExtractedSignals

  ) {

    const changes: Record<string, unknown> = {};

    if (signals.patientName) {

      const updatedName =
        this.nameNormalizer
          .chooseCanonicalName(
            existingCase.demographics.patientName,
            signals.patientName
          );

      if (
        updatedName !==
        existingCase.demographics.patientName
      ) {

        changes.patientName = updatedName;

        existingCase.demographics.patientName =
          updatedName;
      }
    }

    if (signals.normalizedName) {

      changes.normalizedName =
        signals.normalizedName;

      existingCase.demographics.normalizedName =
        signals.normalizedName;
    }

    if (signals.dob) {

      const normalizedDOB =
        this.dateNormalizer.normalize(
          signals.dob
        );

      changes.dob = normalizedDOB;

      existingCase.demographics.dob =
        normalizedDOB;
    }

    if (signals.gender) {

      changes.gender =
        signals.gender;

      existingCase.demographics.gender =
        signals.gender;
    }

    if (Object.keys(changes).length > 0) {

      this.auditLogService.logDemographicsUpdated(
        existingCase,
        existingCase.nurseId,
        changes
      );
    }
  }


  /**
   * Update identity fingerprint
   */
  private updateFingerprint(

    existingCase: any

  ) {

    const fingerprint =
      this.fingerprintService.generateFingerprint({

        nurseId:
          existingCase.nurseId.toString(),

        normalizedName:
          existingCase.demographics
            ?.normalizedName,

        dob:
          existingCase.demographics?.dob,

        gender:
          existingCase.demographics
            ?.gender
      });

    existingCase.identityFingerprint =
      fingerprint;
  }
}