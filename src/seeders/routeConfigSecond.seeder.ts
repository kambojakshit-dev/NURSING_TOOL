import { Types } from "mongoose";
import { PermissionModel } from "../models/Permission";
import { RouteConfigModel } from "../models/RouteConfig";
import { RoleModel } from "../models/Role";

const SYSTEM_USER_ID = new Types.ObjectId("000000000000000000000000");

export const seedRouteConfigsSecond = async (): Promise<void> => {
  console.log("Seeding Route Configs...");

  // ===============================
  //  DELETE InsurancePortal Permission
  // ===============================

  const insurancePermission = await PermissionModel.findOne({
    permissionName: "InsurancePortal"
  });

  if (insurancePermission) {
    await RouteConfigModel.deleteMany({
      permissionId: insurancePermission._id
    });

    await RoleModel.updateMany(
      {},
      { $pull: { permissions: insurancePermission._id } }
    );

    await PermissionModel.deleteOne({
      _id: insurancePermission._id
    });

    console.log(" Deleted InsurancePortal permission");
  }

  // ===============================
  //  Rename AI_Nurse → AI Nursing
  // ===============================

  await PermissionModel.updateOne(
    { permissionName: "AI_Nurse" },
    { $set: { permissionName: "AI Nursing" } }
  );

  // ===============================
  //  Rename Dashboard → SuperAdminDashboard
  // ===============================

  await PermissionModel.updateOne(
    { permissionName: "Dashboard" },
    { $set: { permissionName: "SuperAdminDashboard" } }
  );

  // ===============================
  // Fetch updated permissions
  // ===============================

  const aiPermission = await PermissionModel.findOne({
    permissionName: "AI Nursing"
  });

  const pftPermission = await PermissionModel.findOne({
    permissionName: "PFT"
  });

  if (!aiPermission || !pftPermission) {
    console.log("❌ Required permissions missing. Skipping route seed.");
    return;
  }

  // ===============================
  // AI Nursing Route Tree
  // ===============================

  const aiParent = await RouteConfigModel.findOneAndUpdate(
    { routePath: "/ai-nursing" },
    {
      routeName: "AI Nursing",
      routePath: "/ai-nursing",
      permissionId: aiPermission._id,
      parentRouteId: null,
      createdBy: SYSTEM_USER_ID
    },
    { upsert: true, new: true }
  );

  const aiChildren = [
    { routeName: "Dashboard", routePath: "/ai-nursing/dashboard" },
    { routeName: "Users", routePath: "/ai-nursing/user" },
    { routeName: "Document", routePath: "/ai-nursing/document" }
  ];

  for (const child of aiChildren) {
    await RouteConfigModel.findOneAndUpdate(
      { routePath: child.routePath },
      {
        routeName: child.routeName,
        routePath: child.routePath,
        permissionId: aiPermission._id,
        parentRouteId: aiParent._id,
        createdBy: SYSTEM_USER_ID
      },
      { upsert: true }
    );
  }

  // ===============================
  // PFT Route Tree
  // ===============================

  const pftParent = await RouteConfigModel.findOneAndUpdate(
    { routePath: "/pft" },
    {
      routeName: "PFT",
      routePath: "/pft",
      permissionId: pftPermission._id,
      parentRouteId: null,
      createdBy: SYSTEM_USER_ID
    },
    { upsert: true, new: true }
  );

  const pftChildren = [
    { routeName: "Dashboard", routePath: "/pft/dashboard" },
    { routeName: "Users", routePath: "/pft/users" },
    { routeName: "Document", routePath: "/pft/document" }
  ];

  for (const child of pftChildren) {
    await RouteConfigModel.findOneAndUpdate(
      { routePath: child.routePath },
      {
        routeName: child.routeName,
        routePath: child.routePath,
        permissionId: pftPermission._id,
        parentRouteId: pftParent._id,
        createdBy: SYSTEM_USER_ID
      },
      { upsert: true }
    );
  }

  console.log(" RouteConfig seeding completed.");
};