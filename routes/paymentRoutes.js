
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    createPayment,
    getPaymentDetails,
    getAllPayments,
    updatePaymentStatus,
    deletePayment,
    getMyPayments
} = require("../controllers/paymentController");

// Create Payment
router.post("/create", authMiddleware, createPayment);
// Get My Payments
router.get("/my-payments", authMiddleware, getMyPayments);


// Get Payment Details
router.get("/:paymentId", authMiddleware, getPaymentDetails);

// Get All Payments (Admin Only)
router.get("/", authMiddleware, adminMiddleware, getAllPayments);

// Update Payment Status (Admin Only)
router.put("/:paymentId/status", authMiddleware, adminMiddleware, updatePaymentStatus);

// Delete Payment (Admin Only)
router.delete("/:paymentId", authMiddleware, adminMiddleware, deletePayment);


module.exports = router;
