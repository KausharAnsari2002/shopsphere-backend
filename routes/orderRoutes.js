
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    placeOrder,
    getUserOrders,
    getSingleOrder,
    getAdminSingleOrder,
    cancelOrder,
    updateOrderStatus,
    getAllOrders,
    getOrderStatusHistory,
    getOrderStatistics
} = require("../controllers/orderController");

// Place Order
router.post("/place", authMiddleware, placeOrder);

// User Orders
router.get("/my-orders", authMiddleware, getUserOrders);

// Admin Routes
router.get("/all", authMiddleware, adminMiddleware, getAllOrders);

router.get("/statistics", authMiddleware, adminMiddleware, getOrderStatistics);

router.get("/admin/:orderId", authMiddleware, adminMiddleware, getAdminSingleOrder);

router.patch("/update-status/:orderId", authMiddleware, adminMiddleware, updateOrderStatus);

// User Order Routes
router.get("/:orderId/history", authMiddleware, getOrderStatusHistory);

router.patch("/cancel/:orderId", authMiddleware, cancelOrder);

router.get("/:orderId", authMiddleware, getSingleOrder);

module.exports = router;
