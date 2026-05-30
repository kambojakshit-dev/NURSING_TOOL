import { Types } from "mongoose";

export type CaseAuditAction =
  | "CASE_CREATED"
  | "CASE_AUTO_CREATED"
  | "DOCUMENT_ADDED"
  | "AUTO_MERGED"
  | "MANUAL_MERGED"
  | "IDENTIFIER_ADDED"
  | "DEMOGRAPHICS_UPDATED"
  | "REPORT_INVALIDATED"
  | "CASE_DELETED";

interface CaseAuditLogParams {

  document: any;

  action: CaseAuditAction;

  performedByNurseId: string | Types.ObjectId;

  metadata?: Record<string, unknown>;
}

export class CaseAuditLogService {

  /**
   * Append activity log entry to case
   */
  log(params: CaseAuditLogParams): void {

    const {

      document,
      action,
      performedByNurseId,
      metadata = {}

    } = params;

    if (!document) {
      throw new Error("DOCUMENT_REQUIRED_FOR_AUDIT_LOG");
    }

    document.caseActivityLogs.push({
      action,
      performedByNurseId,
      metadata,
      timestamp: new Date()
    });
  }
  logReportInvalidated(
    document: any,
    nurseId: string | Types.ObjectId
  ) {

    this.log({

      document,

      action: "REPORT_INVALIDATED",

      performedByNurseId: nurseId,

      metadata: {
        reason: "New document merged into case"
      }
    });
  };

  logCaseAutoCreated(
    existingCase: any,
    nurseId: string
  ) {

    existingCase.caseActivityLogs.push({

      action: "CASE_AUTO_CREATED",

      performedByNurseId: nurseId,

      performedAt: new Date()
    });
  }

  /**
   * Specialized helpers (optional but recommended)
   */

  logCaseCreated(
    document: any,
    nurseId: string | Types.ObjectId
  ) {

    this.log({
      document,
      action: "CASE_CREATED",
      performedByNurseId: nurseId
    });
  }


  logAutoMerge(
    document: any,
    nurseId: string | Types.ObjectId,
    matchedFields: string[]
  ) {

    this.log({
      document,
      action: "AUTO_MERGED",
      performedByNurseId: nurseId,
      metadata: { matchedFields }
    });
  }


  logManualMerge(
    document: any,
    nurseId: string | Types.ObjectId
  ) {

    this.log({
      document,
      action: "MANUAL_MERGED",
      performedByNurseId: nurseId,
      metadata: { confirmed: true }
    });
  }


  logIdentifierAdded(
    document: any,
    nurseId: string | Types.ObjectId,
    identifier: string
  ) {

    this.log({
      document,
      action: "IDENTIFIER_ADDED",
      performedByNurseId: nurseId,
      metadata: { identifier }
    });
  }


  logDemographicsUpdated(
    document: any,
    nurseId: string | Types.ObjectId,
    changes: Record<string, unknown>
  ) {

    this.log({
      document,
      action: "DEMOGRAPHICS_UPDATED",
      performedByNurseId: nurseId,
      metadata: changes
    });
  }


  logDocumentAdded(
    document: any,
    nurseId: string | Types.ObjectId,
    fileName: string
  ) {

    this.log({
      document,
      action: "DOCUMENT_ADDED",
      performedByNurseId: nurseId,
      metadata: { fileName }
    });
  }


  logCaseDeleted(
    document: any,
    nurseId: string | Types.ObjectId
  ) {

    this.log({
      document,
      action: "CASE_DELETED",
      performedByNurseId: nurseId
    });
  }
}