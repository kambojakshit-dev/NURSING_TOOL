import { Types } from "mongoose";
import { RoleType } from "../../enums/RoleTypes";
import { UserType } from "../../enums/UserType";

/**
 * Create System Admin
 */
export interface CreateAdminDTO {
  firstName: string;
  email: string;
}

/**
 * Create Nurse
 */
export interface CreateNurseDTO {
  firstName: string;
  lastName: string;
  email: string;
  state?: string;
  city?: string;
  invitedByAdminId: string;
  roleId: string;
}

/**
 * Create Role
 */
export interface CreateRoleDTO {
  roleName: string;
  roleType: RoleType;
  permissions: string[];
  ceratedByAdminId?: string;
}

/**
 * List Users
 */
export interface ListUsersDTO {
  userType?: string;
  invitedByAdminId?: Types.ObjectId;
  page: number;
  limit: number;

}

/**
 * Update User Status
 */
export interface UpdateUserStatusDTO {
  userId: string;
  isActive: boolean;
}

/**
 * Update User
 */
export interface UpdateUserDTO {
  userId: string;
  firstName?: string;
  lastName?: string;
  profilePicFile?: {
    data: Buffer;
    mimetype: string;
    name: string;
  };
}

export interface UpdateUserPasswordDTO {
  userId: string;
  newPassword: string;
  oldPassword: string;
}

export interface VerifyOtpDTO {
  email: string;
  otp: string;
  userType: UserType;
};

export interface UpdatePasswordByEmailDTO {
  email: string;
  newPassword: string;
  userType: UserType;
}

export interface DeleteNurseDTO {
  userId: string;
};

