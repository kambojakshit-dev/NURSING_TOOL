import { Schema, model, Types } from "mongoose";
import { ExtractedSignals }
  from "../Interface/ExtractionPipeline/IExtractedSignals";
  import { MatchingCandidate }
  from "../Interface/Documents/MatchingCandidate";

export interface IPendingUpload {
  uploadId: string;

  nurseId: Types.ObjectId;

  fileName: string;
  s3Key: string;
  sizeInKB: number;

  extractedSignals: ExtractedSignals;

  decision: "PARTIAL_MATCH" | "NO_MATCH";

  candidates?: MatchingCandidate[];

  expiresAt: Date;

  createdAt: Date;
  updatedAt: Date;
}

const PendingUploadSchema = new Schema<IPendingUpload>(
  {
    uploadId: {
      type: String,
      required: true,
      unique: true
    },

    nurseId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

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

    extractedSignals: {
      type: Schema.Types.Mixed,
      required: true
    } as unknown as ExtractedSignals,

    decision: {
      type: String,
      enum: ["PARTIAL_MATCH", "NO_MATCH"],
      required: true
    },

    candidates: {
      type: [Schema.Types.Mixed],
      default: []
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }
    }
  },
  { timestamps: true }
);

export const PendingUploadModel =
  model<IPendingUpload>(
    "PendingUpload",
    PendingUploadSchema
  );