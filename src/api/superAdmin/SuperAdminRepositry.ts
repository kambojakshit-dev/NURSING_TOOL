import { SuperAdmin, ISuperAdmin, SuperAdminDocument } from "../../models/superAdmin";
import { Types } from "mongoose";
import { User } from "../../models/User";
import { IUserDocument } from "../../Interface/Authentication/IUser";
import { UserType } from "../../enums/UserType";
import { RoleModel, IRole } from "../../models/Role";
import { IPermission, PermissionModel } from "../../models/Permission";
import { RouteConfigModel } from "../../models/RouteConfig";
import { ISuperAdminWithRoles }
  from "../../Interface/Users/superadmin.dto";

export class SuperAdminRepository {
  async findByEmail(email: string): Promise<ISuperAdmin | null> {
    return SuperAdmin.findOne({ email }).lean<ISuperAdmin>();
  };

  async findRolesByIds(
    roleIds: Types.ObjectId[]
  ) {
    return RoleModel.find({
      _id: { $in: roleIds }
    });
  };

  async create(data: {
    name: string;
    email: string;
    password: string;
    type: string;
    roles: Types.ObjectId[];
    isActive: boolean;
    invitedBySuperAdminId: Types.ObjectId;
  }): Promise<ISuperAdmin> {
    return SuperAdmin.create(data);
  };

  async findByEmailWithPassword(
    email: string
  ): Promise<SuperAdminDocument | null> {
    return SuperAdmin.findOne({ email }).select("+password");
  };

  async existsByUserId(
    superAdminId: Types.ObjectId
  ): Promise<boolean> {
    const count = await SuperAdmin.countDocuments({
      _id: superAdminId,
      type: UserType.SUPER_ADMIN,
    });

    return count > 0;
  }

  async findAdminById(
    adminId: string
  ): Promise<IUserDocument | null> {
    return User.findOne({
      _id: adminId,
      userType: UserType.ADMIN,
      deletedAt: null,
    });
  }

  async deactivateAdminById(
    adminId: Types.ObjectId
  ): Promise<void> {
    await User.updateOne(
      { _id: adminId },
      { $set: { isActive: false } }
    );
  };

  async deactivateNursesInvitedByAdmin(
    adminId: Types.ObjectId
  ): Promise<void> {
    await User.updateMany(
      {
        userType: UserType.NURSE,
        invitedByAdminId: adminId,
        deletedAt: null,
      },
      { $set: { isActive: false } }
    );
  };

  async activateAdminById(
    adminId: Types.ObjectId
  ): Promise<void> {
    await User.updateOne(
      { _id: adminId },
      { $set: { isActive: true } }
    );
  };

  async findAllSuperAdminRoles(): Promise<IRole[]> {
    return RoleModel.find({
      roleType: "superadmin",
      isActive: true,
    })
      .populate("permissions", "permissionName")
      .sort({ createdAt: -1 })
      .lean<IRole[]>();
  };

  async findAllPermissions(): Promise<IPermission[]> {
    return PermissionModel.find({})
      .sort({ createdAt: -1 })
      .lean();
  };

  async findRoleByNameAndCreator(
    name: string,
    createdByAdminId: Types.ObjectId
  ): Promise<IRole | null> {
    return RoleModel.findOne({
      name,
      createdByAdminId
    });
  };

  async createRole(data: {
    name: string;
    roleType: "admin" | "systemuser" | "superadmin";
    permissions: Types.ObjectId[];
    createdByAdminId: Types.ObjectId;
  }): Promise<IRole> {
    return RoleModel.create({
      ...data,
      isSystem: false,
      isActive: true
    });
  };

  async findRoleById(
    roleId: string
  ) {
    return RoleModel.findById(roleId)
      .populate({
        path: "permissions",
        select: "permissionName",
        model: "Permission"
      })
      .lean();
  };

  async checkRoleById(
    roleId: string
  ): Promise<IRole | null> {
    return RoleModel.findById(roleId);
  }

  async updateRoleById(
    roleId: Types.ObjectId,
    updateData: Partial<IRole>
  ): Promise<void> {
    await RoleModel.updateOne(
      { _id: roleId },
      { $set: updateData }
    );
  };

  async isRoleAssignedToAnyUser(
    roleId: Types.ObjectId
  ): Promise<boolean> {

    const count = await SuperAdmin.countDocuments({
      roleId,
      deletedAt: null
    });

    return count > 0;
  };

  async softDeleteRole(
    roleId: Types.ObjectId
  ): Promise<void> {
    await RoleModel.updateOne(
      { _id: roleId },
      { $set: { isActive: false } }
    );
  };


  async deactivateRole(
    roleId: Types.ObjectId
  ): Promise<void> {
    await RoleModel.updateOne(
      { _id: roleId },
      { $set: { isActive: false } }
    );
  };

  async deactivateUsersByRole(
    roleId: Types.ObjectId
  ): Promise<void> {
    await User.updateMany(
      { roleId, deletedAt: null },
      { $set: { isActive: false } }
    );
  };

  async findByIdWithRoles(
    superAdminId: Types.ObjectId
  ): Promise<SuperAdminDocument | null> {

    return SuperAdmin.findById(superAdminId)
      .select("roles")
      .lean();
  };

  async getPermissionIdsByRoleIds(
    roleIds: Types.ObjectId[]
  ): Promise<Types.ObjectId[]> {

    const roles = await RoleModel.find({
      _id: { $in: roleIds },
      isActive: true
    }).select("permissions").lean();

    const permissionIds = roles.flatMap(
      (role) => role.permissions
    );

    return permissionIds;
  };

  async getRoutesByPermissionIds(
    permissionIds: Types.ObjectId[]
  ): Promise<{ routeName: string; routePath: string }[]> {

    return RouteConfigModel.find({
      permissionId: { $in: permissionIds },
      deletedAt: null
    })
      .select("routeName routePath parentRouteId permissionId _id sequence showInitial")
      .lean();
  };

  async findAllSuperAdmins(): Promise<ISuperAdminWithRoles[]> {
    return SuperAdmin.find({ type: "superadmin" })
      .populate({
        path: "roles",
        select: "name"
      })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean<ISuperAdminWithRoles[]>();
  };

  async findById(
    id: string
  ): Promise<ISuperAdmin | null> {
    return SuperAdmin.findById(id);
  };

  async findSuperAdminById(
    id: string
  ): Promise<ISuperAdmin | null> {
    return SuperAdmin.findById(id)
      .populate({
        path: "roles",
        select: "name"
      })
      .select("-password");
  };

  async updateIsActive(
    id: Types.ObjectId,
    value: boolean
  ): Promise<void> {
    await SuperAdmin.updateOne(
      { _id: id },
      { $set: { isActive: value } }
    );
  };

  async findByIdOne(
    id: string
  ): Promise<ISuperAdmin | null> {
    return SuperAdmin.findById(id)
      .select("-password")
      .lean<ISuperAdmin>();
  };

  async updateById(
    id: Types.ObjectId,
    updateData: Partial<ISuperAdmin>
  ): Promise<void> {
    await SuperAdmin.updateOne(
      { _id: id },
      { $set: updateData }
    );
  };

  async countSuperAdmins(): Promise<number> {
    return SuperAdmin.countDocuments({
      type: UserType.SUPER_ADMIN
    });
  };
}
