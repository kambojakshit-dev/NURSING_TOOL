import { Types } from "mongoose";
import { PermissionModel } from "../models/Permission";
import { RoleModel } from "../models/Role";
import { RouteConfigModel } from "../models/RouteConfig";
import crypto from "crypto";
import { generatePermissionIdentifier } from "../utils/permission/permission.util";

const SYSTEM_USER_ID = new Types.ObjectId("000000000000000000000000");


export const seedRolePermissionRoute = async (): Promise<void> => {
  console.log(" Seeding Role & Permission Route...");

  // ================================
  // CREATE PERMISSION
  // ================================

  let permission = await PermissionModel.findOne({
    permissionName: "Role & Permission"
  });

  if (!permission) {
    permission = await PermissionModel.create({
      permissionName: "Role & Permission",
      permissionIdentifier: generatePermissionIdentifier()
    });

    console.log(" Created permission: Role & Permission");
  }

  // ================================
  //  ASSIGN TO SUPERADMIN ROLE
  // ================================

  const superAdminRole = await RoleModel.findOne({
    name: "superadmin",
    isActive: true
  });

  if (!superAdminRole) {
    console.log("❌ Superadmin role not found.");
    return;
  }

  const alreadyAssigned =
    superAdminRole.permissions.some(
      (permId: Types.ObjectId) =>
        permId.toString() === permission!._id.toString()
    );

  if (!alreadyAssigned) {
    await RoleModel.updateOne(
      { _id: superAdminRole._id },
      { $addToSet: { permissions: permission._id } }
    );

    console.log("✅ Assigned permission to superadmin role");
  }

  // ================================
  // CREATE ROUTE
  // ================================

  await RouteConfigModel.findOneAndUpdate(
    { routePath: "/roles" },
    {
      routeName: "Role & Permission",
      routePath: "/roles",
      permissionId: permission._id,
      parentRouteId: null,
      createdBy: SYSTEM_USER_ID
    },
    { upsert: true }
  );

  console.log("✅ Route created/updated: /roles");

  // ================================
  // DELETE ADMIN ROUTE
  // ================================

  const deleted = await RouteConfigModel.deleteOne({
    routeName: "Admin"
  });

  if (deleted.deletedCount && deleted.deletedCount > 0) {
    console.log(" Deleted route: Admin");
  }

  console.log(" Role & Permission seeding completed.");
};