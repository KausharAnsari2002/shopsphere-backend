
const mongoose = require("mongoose");

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = {
        conn: null,
        promise: null
    };
}

const connectDB = async () => {

    // Check MongoDB environment variable
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing in Vercel environment variables");
    }

    // Reuse existing connection
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    // Create new connection if needed
    if (!cached.promise) {
        cached.promise = mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000
        })
        .then((mongooseInstance) => {
            console.log("MongoDB connected successfully");
            return mongooseInstance;
        })
        .catch((error) => {
            cached.promise = null;
            cached.conn = null;

            console.error("MongoDB connection failed:", error.message);
            throw error;
        });
    }

    try {
        cached.conn = await cached.promise;
        return cached.conn;
    } catch (error) {
        cached.promise = null;
        cached.conn = null;
        throw error;
    }
};

module.exports = connectDB;
