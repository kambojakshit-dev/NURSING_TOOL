import { RouteConfigModel } from "../models/RouteConfig";

export const detectDuplicateRoutes = async (): Promise<void> => {

  console.log("Checking for duplicate routes...");

  const duplicates = await RouteConfigModel.aggregate([
    {
      $group: {
        _id: "$routePath",
        count: { $sum: 1 },
        ids: { $push: "$_id" }
      }
    },
    {
      $match: {
        count: { $gt: 1 }
      }
    }
  ]);

  if (duplicates.length === 0) {
    console.log("No duplicate routes found.");
    return;
  }

  console.log(` Found ${duplicates.length} duplicate routePath entries:\n`);

  for (const duplicate of duplicates) {
    console.log("Route Path:", duplicate._id);
    console.log("Duplicate Count:", duplicate.count);
    console.log("Document IDs:", duplicate.ids);
  }

  console.log(" Duplicate route scan completed.");
};