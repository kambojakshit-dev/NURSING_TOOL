import { Schema, model, Types } from "mongoose";
import { UserType } from "../enums/UserType";

/**
 * Embedded License Schema
 */
const licenseSchema = new Schema(
  {
    licenseState: { type: String, required: true },
    licenseNumber: { type: String, required: true },
    expiryDate: { type: Date, required: true }
  },
  { _id: false }
);

export interface IUser {
  userType: UserType;

  firstName: string;
  lastName: string | null;
  email: string;
  password: string;
  roles?: Types.ObjectId[];
  profilePicUrl?: string | null;
  profilePicFileName?: string | null;
  state?: string;
  city?: string;
  contractStartDate?: Date;
  contractEndDate?: Date;
  licenses?: {
    licenseState: string;
    licenseNumber: string;
    expiryDate: Date;
  }[];

  npiNumber?: string;

  /** Admin who invited this nurse (Admin = tenant) */
  invitedByAdminId?: Types.ObjectId;

  isActive: boolean;

  lastLoginAt?: Date;
  // emailVerified?: boolean;

  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

/**
 * User Schema
 */
const userSchema = new Schema<IUser>(
  {
    userType: {
      type: String,
      enum: Object.values(UserType),
      required: true
    },

    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: false, trim: true },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },
    roles: [
      {
        type: Schema.Types.ObjectId,
        ref: "Role"
      }
    ],
    profilePicUrl: {
      type: String,
      default: null
    },
    profilePicFileName: {
      type: String,
      default: null
    },

    state: String,
    city: String,

    contractStartDate: Date,
    contractEndDate: Date,

    licenses: [licenseSchema],

    npiNumber: String,

    invitedByAdminId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    isActive: {
      type: Boolean,
      default: true
    },

    lastLoginAt: Date,
    deletedAt: {
      type: Date,
      default: null
    },

    // emailVerified: {
    //   type: Boolean,
    //   default: false
    // }
  },
  { timestamps: true }
);

// INDEXES
// Same email allowed under different admins
userSchema.index(
  { email: 1, userType: 1},
  { unique: true, sparse: true }
);

// Fast lookup of nurses per admin
userSchema.index({
  invitedByAdminId: 1,
  firstName: 1,
  lastName: 1
});

// filtering by user type
userSchema.index({ userType: 1 });


export const User = model<IUser>("User", userSchema);
