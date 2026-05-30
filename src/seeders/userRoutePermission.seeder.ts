import { Types } from "mongoose";
import { PermissionModel } from "../models/Permission";
import { RouteConfigModel } from "../models/RouteConfig";
import { RoleModel } from "../models/Role";
import { generatePermissionIdentifier } from "../utils/permission/permission.util";

const SYSTEM_USER_ID = new Types.ObjectId("000000000000000000000000");

export const seedUserPermissionRoute = async (): Promise<void> => {

  console.log(" Seeding User Permission & Route...");

  // ======================================
  //  DELETE EXISTING ROUTE (if any)
  // ======================================

  await RouteConfigModel.deleteOne({
    routePath: "/user"
  });

  console.log(" Existing /user route deleted (if existed)");

  // ======================================
  //  DELETE EXISTING PERMISSION (if any)
  // ======================================

  await PermissionModel.deleteOne({
    permissionName: "User"
  });

  console.log(" Existing 'User' permission deleted (if existed)");

  // ======================================
  //CREATE NEW PERMISSION
  // ======================================

  const permission = await PermissionModel.create({
    permissionName: "User",
    permissionIdentifier: generatePermissionIdentifier()
  });

  console.log(" Created permission: User");

  // ======================================
  // CREATE NEW ROUTE
  // ======================================

  await RouteConfigModel.create({
    routeName: "User",
    routePath: "/user",
    permissionId: permission._id,
    parentRouteId: null,
    createdBy: SYSTEM_USER_ID
  });

  console.log(" Created route: /user");

  // ======================================
  //  ATTACH PERMISSION TO SUPERADMIN
  // ======================================

  const superAdminRole = await RoleModel.findOne({
    name: "superadmin",
    isSystem: true
  });

  if (superAdminRole) {

    const alreadyAssigned = superAdminRole.permissions.some(
      (permId: Types.ObjectId) =>
        permId.toString() === permission._id.toString()
    );

    if (!alreadyAssigned) {
      superAdminRole.permissions.push(permission._id);
      await superAdminRole.save();
      console.log(" Permission assigned to superadmin role");
    } else {
      console.log(" Permission already assigned to superadmin role");
    }

  } else {
    console.log(" Superadmin role not found");
  }

  console.log(" User Permission & Route seeding completed.");
};