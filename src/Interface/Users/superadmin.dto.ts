import { Types } from "mongoose";
import { ISuperAdmin } from "../../models/superAdmin";

export interface CreateSuperAdminDTO {
  name: string;
  email: string;
};





export interface LoginSuperAdminDTO {
  email: string;
};

export interface DeactivateAdminDTO {
  adminId: string;
  superAdminId: string;
};

export interface ActivateAdminDTO {
  adminId: string;
  superAdminId: string;
};

export interface CreateRoleDTO {
  name: string;
  roleType: "admin" | "systemuser" | "superadmin";
  permissions: string[];
  superAdminId?: string;
};

export interface UpdateRoleDTO {
  roleId: string;
  name?: string;
  permissions?: string[];
  superAdminId?: string;
};

export interface DeleteRoleDTO {
  roleId: string;
  superAdminId?: string;
};

export interface DeactivateRoleDTO {
  roleId: string;
  superAdminId?: string;
};

export interface InviteSuperAdminDTO {
  name: string;
  email: string;
  roleIds: string[];
  isActive: boolean;
  invitedBySuperAdminId?: string;
}

export interface ToggleSuperAdminDTO {
  targetSuperAdminId: string;
  loggedInSuperAdminId?: string;
};

export interface UpdateSuperAdminDTO {
  targetSuperAdminId: string;
  name?: string;
  email?: string;
  roles?: string[];
  isActive?: boolean;
  loggedInSuperAdminId?: string;
};

export interface ISuperAdminWithRoles
  extends Omit<ISuperAdmin, "password" | "roles"> {

  _id: Types.ObjectId;

  roles: {
    _id: Types.ObjectId;
    name: string;
  }[];
}