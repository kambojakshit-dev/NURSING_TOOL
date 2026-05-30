import { RoleType } from "../enums/RoleTypes";

/**
 * Create System Admin
 */
export interface CreateAdminDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

/**
 * Create Nurse
 */
export interface CreateNurseDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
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
}
