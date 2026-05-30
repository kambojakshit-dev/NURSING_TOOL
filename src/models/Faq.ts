import { Schema, model, Types } from "mongoose";

export interface IFaq {
  faq: string;
  answer: string; // HTML stored as-is
  createdBy: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

const faqSchema = new Schema<IFaq>(
  {
    faq: {
      type: String,
      required: true,
      trim: true
    },

    answer: {
      type: String,
      required: true
      // HTML content stored as-is
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true
    },

    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);


faqSchema.index({ createdBy: 1 });

export const FaqModel = model<IFaq>("Faq", faqSchema);