import { RouteConfigModel } from "../models/RouteConfig";

export const renameScreeningPatientsRoute = async (): Promise<void> => {
    console.log(
        "Starting route update: /screening/patients → /screening/activity + routeName → Activity Logs"
    );

    const existingRoute = await RouteConfigModel.findOne({
        routePath: "/screening/patients",
        deletedAt: null,
    });

    if (!existingRoute) {
        console.log("Route not found. No update performed.");
        return;
    }

    existingRoute.routePath = "/screening/activity";
    existingRoute.routeName = "Activity Logs";
    existingRoute.updatedAt = new Date();

    await existingRoute.save();

    console.log("Route path and name updated successfully.");
};