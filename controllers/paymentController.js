
const Payment = require("../models/Payment");
const Order = require("../models/Order");

// Create Payment
const createPayment = async (req, res) => {
    try {
        const { orderId, paymentMethod } = req.body;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (order.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const payment = await Payment.create({
            order: orderId,
            user: req.user.id,
            amount: order.totalAmount,
            paymentMethod
        });

        res.status(201).json({
            message: "Payment created successfully",
            payment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get Payment Details
const getPaymentDetails = async (req, res) => {
    try {
        const { paymentId } = req.params;

        const payment = await Payment.findById(paymentId)
            .populate("order")
            .populate("user", "fullName email");

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        if (payment.user._id.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        res.status(200).json({
            message: "Payment details fetched successfully",
            payment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get All Payments (Admin Only)
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("user", "fullName email")
            .populate("order");

        res.status(200).json({
            message: "All payments fetched successfully",
            totalPayments: payments.length,
            payments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};



// Update Payment Status (Admin Only)
const updatePaymentStatus = async (req, res) => {
    try {
        const { paymentStatus, transactionId } = req.body;
        const { paymentId } = req.params;

        const allowedStatuses = ["Pending", "Completed", "Failed", "Refunded"];

        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                message: "Invalid payment status"
            });
        }

        const payment = await Payment.findById(paymentId);

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        payment.paymentStatus = paymentStatus;

        if (transactionId) {
            payment.transactionId = transactionId;
        }

        await payment.save();

        // Sync Order Payment Status
        const orderPaymentStatus = {
            Pending: "Pending",
            Completed: "Paid",
            Failed: "Failed",
            Refunded: "Refunded"
        };

        await Order.findByIdAndUpdate(payment.order, {
            paymentStatus: orderPaymentStatus[paymentStatus]
        });

        res.status(200).json({
            message: "Payment status updated successfully",
            payment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};



 // Delete Payment (Admin Only)
const deletePayment = async (req, res) => {
    try {
        const { paymentId } = req.params;

        const payment = await Payment.findById(paymentId);

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        await Payment.findByIdAndDelete(paymentId);

        res.status(200).json({
            message: "Payment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get My Payments
const getMyPayments = async (req, res) => {
    try {
        const payments = await Payment.find({
            user: req.user.id
        })
            .populate("order")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "My payments fetched successfully",
            totalPayments: payments.length,
            payments
        });

        console.log("Logged in User ID:", req.user.id);
      
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};





module.exports = {
    createPayment,
    getPaymentDetails,
    getAllPayments,
    updatePaymentStatus,
    deletePayment,
    getMyPayments
};
