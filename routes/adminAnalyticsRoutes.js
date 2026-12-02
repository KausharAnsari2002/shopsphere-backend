
const express = require("express");
const router = express.Router();

const {
    getReportSummary,
    getSalesReport,
    getBestSellingProducts,
    getTopCustomers,
    getReportOrderStatistics,
    exportReportsCSV
} = require("../controllers/adminAnalyticsController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Protect all analytics routes
router.use(authMiddleware, adminMiddleware);

// Reports Summary
router.get("/summary", getReportSummary);

// Sales Report
router.get("/sales", getSalesReport);

// Best Selling Products
router.get("/best-selling-products", getBestSellingProducts);

// Top Customers
router.get("/top-customers", getTopCustomers);

// Order Statistics
router.get("/order-statistics", getReportOrderStatistics);

// Export CSV
router.get("/export", exportReportsCSV);

module.exports = router;
