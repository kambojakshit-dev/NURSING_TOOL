import { Types } from "mongoose";
import { PermissionModel } from "../models/Permission";
import { RoleModel } from "../models/Role";
import { RouteConfigModel } from "../models/RouteConfig";
import { generatePermissionIdentifier } from "../utils/permission/permission.util";

const SYSTEM_USER_ID = new Types.ObjectId("000000000000000000000000");

export const seedScreeningWorkflow = async (): Promise<void> => {
  console.log(" Seeding Screening Workflow module...");

  /**
   * ================================
   * CREATE PERMISSION
   * ================================
   */

  let permission = await PermissionModel.findOne({
    permissionName: "Screening Workflow"
  });

  if (!permission) {
    permission = await PermissionModel.create({
      permissionName: "Screening Workflow",
      permissionIdentifier: generatePermissionIdentifier()
    });

    console.log(" Created permission: Screening Workflow");
  }

  if (!permission) {
    throw new Error("Permission creation failed");
  }

  /**
   * ================================
   * ASSIGN TO SUPERADMIN ROLE
   * ================================
   */

  const superAdminRole = await RoleModel.findOne({
    name: "superadmin",
    isActive: true
  });

  if (!superAdminRole) {
    console.log(" Superadmin role not found");
    return;
  }

  const alreadyAssigned = superAdminRole.permissions.some(
    (permId: Types.ObjectId) =>
      permId.toString() === permission!._id.toString()
  );

  if (!alreadyAssigned) {
    await RoleModel.updateOne(
      { _id: superAdminRole._id },
      { $addToSet: { permissions: permission._id } }
    );

    console.log(" Assigned permission to superadmin role");
  }

  /**
   * ================================
   * CALCULATE NEXT ROOT SEQUENCE
   * (ONLY IF ROUTE DOESN'T EXIST)
   * ================================
   */

  let parentRoute = await RouteConfigModel.findOne({
    routePath: "/screening"
  });

  if (!parentRoute) {
    const lastRootRoute = await RouteConfigModel.findOne({
      parentRouteId: null,
      sequence: { $ne: null }
    }).sort({ sequence: -1 });

    const nextSequence = (lastRootRoute?.sequence ?? 0) + 1;

    parentRoute = await RouteConfigModel.create({
      routeName: "Screening Workflow",
      routePath: "/screening",
      permissionId: permission._id,
      parentRouteId: null,
      sequence: nextSequence,
      showInitial: true,
      createdBy: SYSTEM_USER_ID
    });

    console.log(" Root route created: /screening");
  } else {
    console.log(" Root route already exists: /screening");
  }

  /**
   * ================================
   * CREATE CHILD ROUTES
   * ================================
   */

  const childRoutes = [
    { name: "Dashboard", path: "/screening/dashboard" },
    { name: "Users", path: "/screening/users" },
    { name: "Workflow", path: "/screening/workflow" },
    { name: "Patients", path: "/screening/patients" }
  ];

  for (const route of childRoutes) {
    await RouteConfigModel.findOneAndUpdate(
      { routePath: route.path },
      {
        routeName: route.name,
        routePath: route.path,
        permissionId: permission._id,
        parentRouteId: parentRoute._id,
        showInitial: true,
        createdBy: SYSTEM_USER_ID
      },
      {
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    console.log(` Child route ensured: ${route.path}`);
  }

  console.log(" Screening Workflow seeding completed.");
};