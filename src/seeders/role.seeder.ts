import mongoose from "mongoose";
import { RoleModel } from "../models/Role";
import { PermissionModel } from "../models/Permission";

export const seedSystemRoles = async () => {
  try {
    console.log("Checking system roles...");

    const systemUserId = new mongoose.Types.ObjectId(
      "000000000000000000000000"
    );

    /*
       SUPERADMIN ROLE (All Permissions)
    */
    const existingSuperAdminRole = await RoleModel.findOne({
      name: "superadmin",
      roleType: "superadmin",
      isSystem: true
    });

    if (!existingSuperAdminRole) {
      const permissions = await PermissionModel.find({}, { _id: 1 });

      if (!permissions.length) {
        console.log(
          "No permissions found. Run permission seeder first."
        );
        return;
      }

      const permissionIds = permissions.map(p => p._id);

      await RoleModel.create({
        name: "superadmin",
        permissions: permissionIds,
        roleType: "superadmin",
        createdByAdminId: systemUserId,
        isSystem: true,
        isActive: true
      });

      console.log("SuperAdmin role seeded.");
    } else {
      console.log("SuperAdmin role already exists. Skipping...");
    }

    /*
      SYSTEM ADMIN ROLE (No Permissions Initially)
    */
    const existingAdminRole = await RoleModel.findOne({
      name: "System Admin",
      roleType: "admin",
      isSystem: true
    });

    if (!existingAdminRole) {
      await RoleModel.create({
        name: "System Admin",
        permissions: [], // empty array, not null
        roleType: "admin",
        createdByAdminId: systemUserId,
        isSystem: true,
        isActive: true
      });

      console.log("System Admin role seeded.");
    } else {
      console.log("System Admin role already exists. Skipping...");
    }

    /*
       NURSE ROLE (No Permissions Initially)
    */
    const existingNurseRole = await RoleModel.findOne({
      name: "Nurse",
      roleType: "systemuser",
      isSystem: true
    });

    if (!existingNurseRole) {
      await RoleModel.create({
        name: "Nurse",
        permissions: [], // empty array
        roleType: "systemuser",
        createdByAdminId: systemUserId,
        isSystem: true,
        isActive: true
      });

      console.log("Nurse role seeded.");
    } else {
      console.log("Nurse role already exists. Skipping...");
    }

    console.log("System roles seeding completed.");
  } catch (error) {
    console.error("Error seeding system roles:", error);
  }
};