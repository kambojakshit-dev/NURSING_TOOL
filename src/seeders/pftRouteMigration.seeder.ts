import { Types } from "mongoose";
import { RouteConfigModel } from "../models/RouteConfig";

const SYSTEM_USER_ID = new Types.ObjectId("000000000000000000000000");

export const seedPftRouteMigration = async (): Promise<void> => {

  console.log(" Starting PFT Route Migration Seeder...");

  // ======================================
  // STEP 1 — Get /pft Parent Route
  // ======================================

  const pftParentRoute = await RouteConfigModel.findOne({
    routePath: "/pft"
  });

  if (!pftParentRoute) {
    console.log(" Parent /pft route not found.");
    return;
  }

  const permissionId = pftParentRoute.permissionId;
  const parentRouteId = pftParentRoute._id;

  console.log(" Parent route found:", parentRouteId.toString());

  // ======================================
  // STEP 2 — Delete OLD unwanted routes (only once)
  // ======================================

  const oldRoutes = [
    "/pft/document",
    "/pft/users",
    "/ai-nursing/document"
  ];

  await RouteConfigModel.deleteMany({
    routePath: { $in: oldRoutes }
  });

  console.log(" Old routes deleted (if existed)");

  // ======================================
  // STEP 3 — Upsert Child Routes (NO DUPLICATES)
  // ======================================

  const newRoutes = [
    { routeName: "Clinician", routePath: "/pft/clinician" },
    { routeName: "Physician", routePath: "/pft/physician" },
    { routeName: "Order Physician", routePath: "/pft/order-physician" }
  ];

  for (const route of newRoutes) {

    const existingRoute = await RouteConfigModel.findOne({
      routePath: route.routePath
    });

    if (existingRoute) {
      console.log(`/pft/clinician /pft/physician /pft/order-physician already present`);
    } else {
      await RouteConfigModel.create({
        routeName: route.routeName,
        routePath: route.routePath,
        permissionId: permissionId,
        parentRouteId: parentRouteId,
        createdBy: SYSTEM_USER_ID
      });

      console.log(` Created route: ${route.routePath}`);
    }
  }

  console.log(" PFT Route Migration completed successfully.");
};