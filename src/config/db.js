const mongoose = require("mongoose");

async function connectToDB() {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("MONGO_URI is not set");
    }

    mongoose.set("strictQuery", true);

    try {
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000,
        });

        console.log("Connected to DB");
    } catch (error) {
        console.error("Database connection error:", error.message);
        throw error;
    }
}

module.exports = connectToDB;