import { Types } from "mongoose";
import { RouteConfigModel } from "../models/RouteConfig";

const SYSTEM_USER_ID = new Types.ObjectId("000000000000000000000000");

export const seedPftUserDetailsRoute = async (): Promise<void> => {

  console.log(" Starting PFT User Details Route Seeder...");

  await RouteConfigModel.updateMany(
    { showInitial: { $exists: false } },
    { $set: { showInitial: true } }
  );

  console.log(" showInitial field ensured for existing routes");

  const parentRoute = await RouteConfigModel.findOne({
    routePath: "/pft"
  });

  if (!parentRoute) {
    console.log(" Parent /pft route not found.");
    return;
  }

  const permissionId = parentRoute.permissionId;
  const parentRouteId = parentRoute._id;

  console.log(" Parent route found:", parentRouteId.toString());

  const existingRoute = await RouteConfigModel.findOne({
    routePath: "/pft/user-details"
  });

  if (existingRoute) {

    await RouteConfigModel.updateOne(
      { _id: existingRoute._id },
      { $set: { showInitial: false } }
    );

    console.log(" Route already exists. showInitial updated to false.");
    return;
  }

  await RouteConfigModel.create({
    routeName: "PftUserDetails",
    routePath: "/pft/user-details",
    permissionId: permissionId,
    parentRouteId: parentRouteId,
    showInitial: false, 
    createdBy: SYSTEM_USER_ID
  });

  console.log(" PftUserDetails route created successfully.");

  console.log(" PFT User Details Route Seeder completed.");
};