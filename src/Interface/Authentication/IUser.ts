import { Document, Types } from "mongoose";
import { UserType } from "../../enums/UserType";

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
  deletedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserDocument extends IUser, Document { }
