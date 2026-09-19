const mongoose = require("mongoose");
const dns = require("dns");

// Use public DNS resolvers to avoid Node.js / Windows c-ares "querySrv ECONNREFUSED" issues with mongodb+srv
try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (dnsErr) {
    console.warn("Could not set custom DNS servers:", dnsErr.message);
}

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