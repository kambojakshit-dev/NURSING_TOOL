import crypto from "crypto";
import { PermissionModel } from "../models/Permission";
import { generatePermissionIdentifier } from "../utils/permission/permission.util";

export const seedPermissions = async () => {
  const permissionsToSeed = [
    "PFT",
    "AI_Nurse",
    "InsurancePortal",
    "Dashboard",
    "Admin"
  ];

  for (const name of permissionsToSeed) {

    const existing = await PermissionModel.findOne({
      permissionName: name
    });

    if (!existing) {
      await PermissionModel.create({
        permissionName: name,
        permissionIdentifier: generatePermissionIdentifier()
      });

      console.log(`Seeded permission: ${name}`);
    }
  }

  console.log("Permission seeding completed.");
};