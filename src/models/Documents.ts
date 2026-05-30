import { Schema, model, Types } from "mongoose";
import { DocumentStatus } from "../enums/DocumentStatus";

/**
 * Represents a nurse-scoped patient case container.
 * One Document = one resident case for one nurse.
 */

const IdentifierSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["MRN", "FACILITY_MRN", "EHR_ID"],
      required: true
    },

    value: {
      type: String,
      required: true,
      index: true
    },

    facilityName: {
      type: String,
      default: null
    },

    facilityNormalized: {
      type: String,
      default: null,
      index: true
    },

    addedBy: {
      type: Types.ObjectId,
      required: true,
      ref: "User"
    },

    addedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const ExtractedSignalsSchema = new Schema(
  {
    mrn: { type: String, default: null },
    patientName: { type: String, default: null },
    normalizedName: { type: String, default: null },
    dob: { type: String, default: null },
    gender: {
      type: String,
      enum: ["male", "female", "other", null],
      default: null
    },
    facility: { type: String, default: null },

    confidence: {
      mrn: { type: Number, default: 0 },
      patientName: { type: Number, default: 0 },
      dob: { type: Number, default: 0 },
      gender: { type: Number, default: 0 },
      facility: { type: Number, default: 0 }
    }
  },
  { _id: false }
);

const SourceDocumentSchema = new Schema(
  {
    fileName: {
      type: String,
      required: true
    },

    s3Key: {
      type: String,
      required: true
    },

    sizeInKB: {
      type: Number,
      required: true
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    },

    extractedSignals: {
      type: ExtractedSignalsSchema,
      default: null
    }
  },
  { _id: true }
);

const CaseActivityLogSchema = new Schema(
  {
    action: {
      type: String,
      enum: [
        "CASE_CREATED",
        "CASE_AUTO_CREATED",
        "DOCUMENT_ADDED",
        "AUTO_MERGED",
        "MANUAL_MERGED",
        "IDENTIFIER_ADDED",
        "DEMOGRAPHICS_UPDATED",
        "REPORT_INVALIDATED",
        "CASE_DELETED"
      ],
      required: true
    },

    performedByNurseId: {
      type: Types.ObjectId,
      required: true,
      ref: "User"
    },

    metadata: {
      type: Schema.Types.Mixed,
      default: null
    },

    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const DocumentSchema = new Schema(
  {

    /**
     * Identity boundary
     */
    nurseId: {
      type: Types.ObjectId,
      required: true,
      index: true,
      ref: "User"
    },
    /**
     * Human-readable case identifier
     */
    docId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    /**
     * Identity fingerprint for race-condition prevention
     */
    identityFingerprint: {
      type: String,
      default: null,
      index: true
    },

    /**
     * Patient demographics (case-level canonical signals)
     */
    demographics: {
      patientName: { type: String, default: null },
      normalizedName: { type: String, default: null },

      dob: { type: String, default: null },

      gender: {
        type: String,
        enum: ["male", "female", "other", null],
        default: null
      }
    },

    /**
     * Multi-source identifiers (multi-MRN support)
     */
    identifiers: {
      type: [IdentifierSchema],
      default: []
    },

    /**
     * Uploaded documents
     */
    sourceDocuments: {
      type: [SourceDocumentSchema],
      default: []
    },

    /**
     * Processing lifecycle
     */
    status: {
      type: String,
      enum: Object.values(DocumentStatus),
      default: DocumentStatus.DRAFT,
      required: true
    },

    failureReason: {
      type: String,
      default: null
    },

    aiPromptVersion: {
      type: String,
      required: true
    },

    /**
     * Generated output
     */
    resultPdf: {
      s3Key: { type: String, default: null },
      generatedAt: { type: Date, default: null }
    },

    /**
     * Case activity logs (HIPAA traceability)
     */
    caseActivityLogs: {
      type: [CaseActivityLogSchema],
      default: []
    },

    /**
     * Auto-expiration support
     */
    expiresAt: {
      type: Date,
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

/**
 * Prevent duplicate case creation inside same nurse scope
 */
DocumentSchema.index(
  { nurseId: 1, identityFingerprint: 1 },
  { unique: true, sparse: true }
);

/**
 * Fast MRN lookup inside nurse scope
 */
DocumentSchema.index({
  nurseId: 1,
  "identifiers.value": 1
});

/**
 * Fast demographic lookup
 */
DocumentSchema.index({
  nurseId: 1,
  "demographics.normalizedName": 1,
  "demographics.dob": 1
});

export const DocumentModel = model("Document", DocumentSchema);