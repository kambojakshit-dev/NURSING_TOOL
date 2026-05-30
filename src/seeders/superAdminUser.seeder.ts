import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { SuperAdmin } from "../models/superAdmin";
import { RoleModel } from "../models/Role";

export const seedSuperAdminUser = async () => {
  try {
    console.log("Checking SuperAdmin user...");

    const email = "superadmin@gmail.com"; // change for production
    const plainPassword = "superAdmin@123"; // change in production

    // Check if already exists
    const existing = await SuperAdmin.findOne({ email });

    if (existing) {
      console.log("SuperAdmin user already exists. Skipping...");
      return;
    }

    //  Find SuperAdmin Role
    const superAdminRole = await RoleModel.findOne({
      name: "superadmin",
      roleType: "superadmin",
      isSystem: true
    }).select("_id");

    if (!superAdminRole) {
      console.log(
        "SuperAdmin role not found. Run role seeder first."
      );
      return;
    }

    //  Hash password
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    //  Create SuperAdmin user with role ObjectId
    await SuperAdmin.create({
      name: "Super Admin",
      email,
      password: hashedPassword,
      type: "superadmin",
      roles: [superAdminRole._id]   //  Correct
    });

    console.log("SuperAdmin user seeded successfully.");
    console.log("Login Credentials:");
    console.log("Email:", email);
    console.log("Password:", plainPassword);

  } catch (error) {
    console.error("Error seeding SuperAdmin user:", error);
  }
};