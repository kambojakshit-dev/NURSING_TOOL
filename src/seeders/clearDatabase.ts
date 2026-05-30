import mongoose from "mongoose";

export const clearDatabase = async () => {
    try {
        if (process.env.NODE_ENV === "production") {
            throw new Error(" Cannot clear database in production!");
        }

        if (!mongoose.connection.db) {
            throw new Error("Database connection not initialized");
        }

        const collections = await mongoose.connection.db.collections();

        if (collections.length === 0) {
            console.log("No collections found.");
            return;
        }

        for (const collection of collections) {
            console.log(`Dropping: ${collection.collectionName}`);
            await collection.drop();
        }

        console.log("✅ All collections deleted successfully.");
    } catch (error) {
        console.error("Error clearing database:", error);
    }
};