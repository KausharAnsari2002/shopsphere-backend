
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const path = require("path");
const cors = require("cors");

dotenv.config();

const app = express();

// Import Routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const userRoutes = require("./routes/userRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminAnalyticsRoutes = require("./routes/adminAnalyticsRoutes");

// Allowed Frontend URLs
const allowedOrigins = [
    "https://shop-sphere-sigma-six.vercel.app",
    "https://shop-sphere-kaushar.vercel.app",
    "https://shop-sphere-o2oi.vercel.app"
];

// CORS Configuration
const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.log("Blocked CORS origin:", origin);
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

// CORS must run before database middleware and routes
app.use(cors(corsOptions));

// Handle preflight requests
app.options("*", cors(corsOptions));

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Files
app.use(express.static(path.join(__dirname, "public")));
app.use("/images", express.static(path.join(__dirname, "public", "images")));

// Database Connection for API Requests
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("Database connection error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Product Routes
app.use("/api/products", productRoutes);

// Category Routes
app.use("/api/categories", categoryRoutes);

// Cart Routes
app.use("/api/cart", cartRoutes);

// Order Routes
app.use("/api/orders", orderRoutes);

// Payment Routes
app.use("/api/payments", paymentRoutes);

// User Routes
app.use("/api/users", userRoutes);

// Admin Routes
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/analytics", adminAnalyticsRoutes);

// Home Route
app.get("/", (req, res) => {
    res.status(200).send("Welcome to ShopSphere API!");
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    res.status(err.message === "Not allowed by CORS" ? 403 : 500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

// Local Server
const PORT = process.env.PORT || 8080;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`ShopSphere server running on port ${PORT}`);
    });
}

// Vercel Export
module.exports = app;
