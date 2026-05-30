import mongoose from "mongoose";
import dotenv from "dotenv";
import { seedPermissions } from "./permission.seeder";
import { seedSystemRoles } from "./role.seeder";
import { seedRouteConfigs } from "./routeConfig.seeder";
import { seedSuperAdminUser } from "./superAdminUser.seeder";
import { clearDatabase } from "./clearDatabase";
import { seedRouteConfigsSecond } from "./routeConfigSecond.seeder";
import { seedRolePermissionRoute } from "./rolePermissionRoute.seeder";
import { seedUserPermissionRoute } from "./userRoutePermission.seeder";
import { seedRouteSequence } from "./seedRouteSequence"
import { seedPftRouteMigration } from "./pftRouteMigration.seeder";
import { detectDuplicateRoutes } from "./detectDuplicateRoutes.seeder";
import { seedPftUserDetailsRoute } from "./pftUserDetailsRoute.seeder";
import { seedScreeningWorkflow } from "./seedScreeningWorkflow.seeder";

dotenv.config();

const runSeeder = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI as string);

        console.log("Connected to DB");

        // Seed permissions first
        // await seedPermissions();
        // await seedRouteConfigs();
        //  Then seed system roles
        // await seedSystemRoles();
        // await seedSuperAdminUser();
        // await clearDatabase();
        // await seedRouteConfigsSecond();

        // await seedRolePermissionRoute();

        // await seedUserPermissionRoute();
        // await seedRouteSequence();
        // await detectDuplicateRoutes();
        // await seedPftRouteMigration();
        // await seedPftUserDetailsRoute();
        await seedScreeningWorkflow();
        console.log("Master data seeding completed.");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

runSeeder();