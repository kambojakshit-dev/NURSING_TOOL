import { Schema, model, Types } from "mongoose";

export interface IContactRequest {
  adminId: Types.ObjectId;
  nurseId: Types.ObjectId;
  subject: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

const contactRequestSchema = new Schema<IContactRequest>(
  {
    adminId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    nurseId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    subject: {
      type: String,
      required: true,
      trim: true
    },

    message: {
      type: String,
      required: true
    },

    deletedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

contactRequestSchema.index({ adminId: 1});

export const ContactRequestModel =
  model<IContactRequest>("ContactRequest", contactRequestSchema);