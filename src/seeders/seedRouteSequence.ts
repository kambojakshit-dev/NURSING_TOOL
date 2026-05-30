import { RouteConfigModel } from "../models/RouteConfig";

export const seedRouteSequence = async (): Promise<void> => {

  console.log(" Seeding Route Sequence...");

  // Reset all top-level sequences first (clean state)
  await RouteConfigModel.updateMany(
    { parentRouteId: null },
    { $set: { sequence: null } }
  );

  const orderedRoutes = [
    { routePath: "/dashboard", sequence: 1 },
    { routePath: "/user", sequence: 2 },
    { routePath: "/roles", sequence: 3 },
    { routePath: "/ai-nursing", sequence: 4 },
    { routePath: "/pft", sequence: 5 }
  ];

  for (const item of orderedRoutes) {

    const route = await RouteConfigModel.findOne({
      routePath: item.routePath,
      parentRouteId: null
    });

    if (route) {
      route.sequence = item.sequence;
      await route.save();
      console.log(
        ` Updated sequence for ${item.routePath} → ${item.sequence}`
      );
    } else {
      console.log(
        ` Top-level route not found: ${item.routePath}`
      );
    }
  }

  console.log(" Route sequence seeding completed.");
};