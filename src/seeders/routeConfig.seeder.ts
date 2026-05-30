import mongoose from "mongoose";
import { RouteConfigModel } from "../models/RouteConfig";
import { PermissionModel } from "../models/Permission";

export const seedRouteConfigs = async () => {
  try {
    console.log("Seeding Route Configurations...");

    const systemUserId = new mongoose.Types.ObjectId(
      "000000000000000000000000"
    );

    const routesToSeed = [
      {
        routeName: "Dashboard",
        routePath: "/dashboard",
        permissionName: "Dashboard"
      },
      {
        routeName: "Admin",
        routePath: "/user",
        permissionName: "Admin"
      }
    ];

    for (const route of routesToSeed) {
      //  Check if route already exists
      const existingRoute = await RouteConfigModel.findOne({
        routePath: route.routePath,
        deletedAt: null
      });

      if (existingRoute) {
        console.log(`Route already exists: ${route.routeName}`);
        continue;
      }

      //  Find permission by name
      const permission = await PermissionModel.findOne({
        permissionName: route.permissionName
      });

      if (!permission) {
        console.warn(
          `Permission "${route.permissionName}" not found. Skipping route "${route.routeName}".`
        );
        continue;
      }

      // Create route config using permission._id
      await RouteConfigModel.create({
        routeName: route.routeName,
        routePath: route.routePath,
        permissionId: permission._id,  // actual ObjectId
        parentRouteId: null,
        createdBy: systemUserId,
        updatedBy: null,
        deletedAt: null,
        deletedBy: null
      });

      console.log(`Seeded route: ${route.routeName}`);
    }

    console.log("RouteConfig seeding completed.");
  } catch (error) {
    console.error("Error seeding RouteConfig:", error);
  }
};