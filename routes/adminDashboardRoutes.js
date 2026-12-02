
const express = require("express");
const router = express.Router();

// Controller
const getAdminDashboard = require("../controllers/adminDashboardController");

// Middlewares
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Admin Dashboard API
router.get(
    "/",
    authMiddleware,
    adminMiddleware,
    getAdminDashboard
);

module.exports = router;
