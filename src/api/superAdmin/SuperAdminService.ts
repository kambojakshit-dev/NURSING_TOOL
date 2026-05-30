import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import { SuperAdminRepository } from "../superAdmin/SuperAdminRepositry";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { ROLE_MESSAGES, SUPER_ADMIN_MESSAGES } from "../../constants/messages";
import { CreateSuperAdminDTO, DeactivateAdminDTO, ActivateAdminDTO, CreateRoleDTO, UpdateRoleDTO, DeleteRoleDTO, DeactivateRoleDTO, InviteSuperAdminDTO, ToggleSuperAdminDTO, UpdateSuperAdminDTO } from "../../Interface/Users/superadmin.dto";
import { EmailService } from "../../commanService/Email/EmailService";
import { USER_MESSAGES } from "../../constants/messages";
import JwtService from "../../commanService/JWT/JwtService";
import { Types } from "mongoose";
import { UserType } from "../../enums/UserType";
import { IRole } from "../../models/Role";
import { generateStrongPassword } from "../../utils/password/generateRandomPassword";
import { ISuperAdmin } from "../../models/superAdmin";


const DEFAULT_SUPER_ADMIN_PASSWORD = "superAdmin@123";

export class SuperAdminService {
  constructor(
    private readonly superAdminRepo: SuperAdminRepository,
    private readonly emailService: EmailService
  ) { }

  // services/SuperAdminService.ts
  async login(email: string, password: string) {
    const superAdmin =
      await this.superAdminRepo.findByEmailWithPassword(email);

    if (!superAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_CREDENTIALS,
        null,
        StatusCodes.UNAUTHORIZED
      );
    }

    const isMatch = await bcrypt.compare(
      password,
      superAdmin.password
    );

    if (!isMatch) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_CREDENTIALS,
        null,
        StatusCodes.UNAUTHORIZED
      );
    }

    const tokenPayload = {
      userId: superAdmin._id.toString(),
      email: superAdmin.email,
      roles: ["SUPER_ADMIN"],
      permissions: ["*"] as string[]
    };

    const tokens = JwtService.generateTokenPair(tokenPayload);

    return ServiceResponse.success(
      USER_MESSAGES.LOGIN_SUCCESS,
      {
        user: {
          id: superAdmin._id,
          email: superAdmin.email,
          type: superAdmin.type
        },
        tokens
      },
      StatusCodes.OK
    );
  };

  async deactivateAdminAndNurses(data: DeactivateAdminDTO) {
    const { adminId, superAdminId } = data;
    console.log("superAdminId:", superAdminId, "adminId:", adminId);

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );
    console.log("isSuperAdmin:", isSuperAdmin);
    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const adminUser = await this.superAdminRepo.findAdminById(adminId);

    if (!adminUser) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (adminUser.userType !== UserType.ADMIN) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_USER_TYPE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    await this.superAdminRepo.deactivateAdminById(adminUser._id);

    await this.superAdminRepo.deactivateNursesInvitedByAdmin(adminUser._id);

    return ServiceResponse.success(
      USER_MESSAGES.ADMIN_AND_NURSES_DEACTIVATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async activateAdmin(data: ActivateAdminDTO) {
    const { adminId, superAdminId } = data;

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const adminUser = await this.superAdminRepo.findAdminById(adminId);

    if (!adminUser) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (adminUser.userType !== UserType.ADMIN) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_USER_TYPE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    await this.superAdminRepo.activateAdminById(adminUser._id);

    return ServiceResponse.success(
      USER_MESSAGES.ADMIN_ACTIVATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async listSuperAdminRoles(
    superAdminId?: string
  ) {
    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const roles =
      await this.superAdminRepo.findAllSuperAdminRoles();

    return ServiceResponse.success(
      ROLE_MESSAGES.SUPERADMIN_ROLES_FETCHED,
      roles,
      StatusCodes.OK
    );
  };

  async listAllPermissions(superAdminId?: string) {
    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const permissions =
      await this.superAdminRepo.findAllPermissions();

    return ServiceResponse.success(
      ROLE_MESSAGES.PERMISSIONS_FETCHED_SUCCESSFULLY,
      permissions,
      StatusCodes.OK
    );
  };

  async createRole(data: CreateRoleDTO) {
    const { name, roleType, permissions, superAdminId } = data;

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const createdByAdminId =
      new Types.ObjectId(superAdminId);

    const existingRole =
      await this.superAdminRepo.findRoleByNameAndCreator(
        name,
        createdByAdminId
      );

    if (existingRole) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_ALREADY_EXISTS,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const permissionObjectIds =
      permissions.map(
        (id) => new Types.ObjectId(id)
      );

    const role =
      await this.superAdminRepo.createRole({
        name,
        roleType,
        permissions: permissionObjectIds,
        createdByAdminId
      });

    return ServiceResponse.success(
      ROLE_MESSAGES.ROLE_CREATED_SUCCESSFULLY,
      role,
      StatusCodes.CREATED
    );
  };

  async getRoleById(
    roleId: string,
    superAdminId?: string
  ) {

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const role =
      await this.superAdminRepo.findRoleById(roleId);

    if (!role) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    return ServiceResponse.success(
      ROLE_MESSAGES.ROLE_FETCHED_SUCCESSFULLY,
      role,
      StatusCodes.OK
    );
  };

  async updateRole(data: UpdateRoleDTO) {
    const { roleId, name, permissions, superAdminId } = data;

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const existingRole =
      await this.superAdminRepo.checkRoleById(roleId);

    if (!existingRole) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (existingRole.isSystem) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.CANNOT_EDIT_SYSTEM_ROLE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const updatePayload: Partial<IRole> = {};

    if (name) updatePayload.name = name;

    if (permissions) {
      updatePayload.permissions =
        permissions.map(id => new Types.ObjectId(id));
    }

    await this.superAdminRepo.updateRoleById(
      new Types.ObjectId(roleId),
      updatePayload
    );

    return ServiceResponse.success(
      ROLE_MESSAGES.ROLE_UPDATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async deleteRole(data: DeleteRoleDTO) {

    const { roleId, superAdminId } = data;

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const role =
      await this.superAdminRepo.findRoleById(roleId);

    if (!role) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (role.isSystem) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.CANNOT_DELETE_SYSTEM_ROLE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    if (!role.isActive) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_ALREADY_DELETED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    //  NEW CHECK: Role assigned to any user
    const isAssigned =
      await this.superAdminRepo.isRoleAssignedToAnyUser(
        new Types.ObjectId(roleId)
      );

    if (isAssigned) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_ALREADY_IN_USE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    await this.superAdminRepo.softDeleteRole(
      new Types.ObjectId(roleId)
    );

    return ServiceResponse.success(
      ROLE_MESSAGES.ROLE_DELETED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async deactivateRole(data: DeactivateRoleDTO) {

    const { roleId, superAdminId } = data;

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const role =
      await this.superAdminRepo.findRoleById(roleId);

    if (!role) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (role.isSystem) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.CANNOT_EDIT_SYSTEM_ROLE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    if (!role.isActive) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_ALREADY_DELETED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    await this.superAdminRepo.deactivateRole(
      new Types.ObjectId(roleId)
    );

    await this.superAdminRepo.deactivateUsersByRole(
      new Types.ObjectId(roleId)
    );

    return ServiceResponse.success(
      ROLE_MESSAGES.ROLE_DEACTIVATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async inviteSuperAdmin(dto: InviteSuperAdminDTO) {

    const {
      name,
      email,
      roleIds,
      isActive,
      invitedBySuperAdminId
    } = dto;

    if (!invitedBySuperAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(invitedBySuperAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const existing =
      await this.superAdminRepo.findByEmail(email);

    if (existing) {
      return ServiceResponse.failure(
        SUPER_ADMIN_MESSAGES.ALREADY_EXISTS,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    if (!roleIds || roleIds.length === 0) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.INVALID_ROLE_TYPE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    // Convert to ObjectIds
    const roleObjectIds = roleIds.map(id => new Types.ObjectId(id));

    const roles =
      await this.superAdminRepo.findRolesByIds(roleObjectIds);

    if (roles.length !== roleIds.length) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_INACTIVE_OR_MISSING,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    // Ensure all roles are active and superadmin type
    const invalidRole = roles.find(
      role => !role.isActive
    );

    if (invalidRole) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.INVALID_ROLE_TYPE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const password = generateStrongPassword(8);
    const hashedPassword = await bcrypt.hash(password, 10);

    const superAdmin =
      await this.superAdminRepo.create({
        name,
        email,
        password: hashedPassword,
        type: "superadmin",
        roles: roleObjectIds,
        isActive,   // 👈 From frontend
        invitedBySuperAdminId:
          new Types.ObjectId(invitedBySuperAdminId)
      });

    try {
      await this.emailService.sendWelcomeEmail(
        name,
        email,
        password
      );
    } catch (err) {
      console.error(
        "Failed to send super admin invite email:",
        err
      );
    }

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.CREATED_SUCCESSFULLY,
      {
        name: superAdmin.name,
        email: superAdmin.email,
        roleIds
      },
      StatusCodes.CREATED
    );
  }

  async getMyRoutes(superAdminId?: string) {

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    //  Fetch superadmin with roles
    const superAdmin =
      await this.superAdminRepo.findByIdWithRoles(
        new Types.ObjectId(superAdminId)
      );

    if (!superAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    const roleIds = superAdmin.roles;

    if (!roleIds.length) {
      return ServiceResponse.success(
        SUPER_ADMIN_MESSAGES.NO_ROLES_ASSIGNED,
        [],
        StatusCodes.OK
      );
    }

    // Fetch permissions from roles
    const permissionIds =
      await this.superAdminRepo.getPermissionIdsByRoleIds(roleIds);

    if (!permissionIds.length) {
      return ServiceResponse.success(
        SUPER_ADMIN_MESSAGES.NO_PERMISSIONS_FOUND,
        [],
        StatusCodes.OK
      );
    }

    //  Fetch routes by permissionIds
    const routes =
      await this.superAdminRepo.getRoutesByPermissionIds(permissionIds);

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.ROUTES_FETCHED_SUCCESSFULLY,
      routes,
      StatusCodes.OK
    );
  };

  async listSuperAdmins(superAdminId?: string) {

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const superAdmins =
      await this.superAdminRepo.findAllSuperAdmins();

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.FETCHED_SUCCESSFULLY,
      superAdmins,
      StatusCodes.OK
    );
  };

  async activateSuperAdmin(data: ToggleSuperAdminDTO) {

    const { targetSuperAdminId, loggedInSuperAdminId } = data;

    if (!loggedInSuperAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(loggedInSuperAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const target =
      await this.superAdminRepo.findById(targetSuperAdminId);

    if (!target) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    await this.superAdminRepo.updateIsActive(
      new Types.ObjectId(targetSuperAdminId),
      true
    );

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.ACTIVATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async deactivateSuperAdmin(data: ToggleSuperAdminDTO) {

    const { targetSuperAdminId, loggedInSuperAdminId } = data;

    if (!loggedInSuperAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(loggedInSuperAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    if (targetSuperAdminId === loggedInSuperAdminId) {
      return ServiceResponse.failure(
        SUPER_ADMIN_MESSAGES.CANNOT_DEACTIVATE_SELF,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const target =
      await this.superAdminRepo.findById(targetSuperAdminId);

    if (!target) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    await this.superAdminRepo.updateIsActive(
      new Types.ObjectId(targetSuperAdminId),
      false
    );

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.DEACTIVATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async getSuperAdminById(
    targetSuperAdminId: string,
    loggedInSuperAdminId?: string
  ) {

    if (!loggedInSuperAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(loggedInSuperAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const superAdmin =
      await this.superAdminRepo.findSuperAdminById(targetSuperAdminId);

    if (!superAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.FETCHED_SUCCESSFULLY,
      superAdmin,
      StatusCodes.OK
    );
  };

  async updateSuperAdmin(data: UpdateSuperAdminDTO) {

    const {
      targetSuperAdminId,
      name,
      email,
      roles,
      isActive,
      loggedInSuperAdminId
    } = data;

    if (!loggedInSuperAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(loggedInSuperAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const existing =
      await this.superAdminRepo.findByIdOne(targetSuperAdminId);

    if (!existing) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    const updatePayload: Partial<ISuperAdmin> = {};

    if (name) updatePayload.name = name;
    if (email) updatePayload.email = email;
    if (roles)
      updatePayload.roles =
        roles.map(id => new Types.ObjectId(id));
    if (typeof isActive === "boolean")
      updatePayload.isActive = isActive;

    await this.superAdminRepo.updateById(
      new Types.ObjectId(targetSuperAdminId),
      updatePayload
    );

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.UPDATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async getSuperAdminCount(superAdminId?: string) {

    if (!superAdminId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const totalSuperAdmins =
      await this.superAdminRepo.countSuperAdmins();

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.FETCHED_SUCCESSFULLY,
      { totalSuperAdmins },
      StatusCodes.OK
    );
  };
}