
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const mongoose = require("mongoose");

// Place Order
const placeOrder = async (req, res) => {
    try {

        const { paymentMethod, shippingAddress } = req.body;

        // Validate Payment Method
        if (!["COD", "ONLINE"].includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method. Choose COD or ONLINE"
            });
        }

        // Online Payment Not Integrated Yet
        if (paymentMethod === "ONLINE") {
            return res.status(400).json({
                message: "Online payment is not available yet. Please choose COD."
            });
        }

        // Validate Shipping Address
        const requiredFields = [
            "fullName",
            "phone",
            "address",
            "city",
            "state",
            "pinCode"
        ];

        if (
            !shippingAddress ||
            requiredFields.some(
                (field) =>
                    typeof shippingAddress[field] !== "string" ||
                    !shippingAddress[field].trim()
            )
        ) {
            return res.status(400).json({
                message: "Please provide all shipping address details"
            });
        }

        // Validate Mobile Number
        if (!/^[6-9]\d{9}$/.test(shippingAddress.phone.trim())) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit mobile number"
            });
        }

        // Validate PIN Code
        if (!/^\d{6}$/.test(shippingAddress.pinCode.trim())) {
            return res.status(400).json({
                message: "Please enter a valid 6-digit PIN code"
            });
        }

        // Get User Cart
        const cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Cart is empty"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        // Calculate Total Amount
        for (const item of cart.items) {

            const product = item.product;

            if (!product) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            // Validate Quantity
            if (
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    message: "Invalid product quantity"
                });
            }

            // Validate Stock
            if (item.quantity > product.stock) {
                return res.status(400).json({
                    message: `Only ${product.stock} units available for ${product.name}`
                });
            }

            orderItems.push({
                product: product._id,
                quantity: item.quantity,
                price: product.price
            });

            totalAmount += product.price * item.quantity;
        }

        // Create Order
        const order = await Order.create({
            user: req.user.id,

            items: orderItems,

            shippingAddress: {
                fullName: shippingAddress.fullName.trim(),
                phone: shippingAddress.phone.trim(),
                address: shippingAddress.address.trim(),
                city: shippingAddress.city.trim(),
                state: shippingAddress.state.trim(),
                pinCode: shippingAddress.pinCode.trim()
            },

            totalAmount,

            paymentMethod,

            paymentStatus: "Pending",

            status: "pending",

            statusHistory: [
                {
                    status: "pending"
                }
            ]
        });

        // Clear Cart After Successful Order
        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {

        console.error("Place Order Error:", error);

        res.status(500).json({
            message: "Error placing order",
            error: error.message
        });
    }
};


// Get User Orders
const getUserOrders = async (req, res) => {
    try {

        const orders = await Order.find({
            user: req.user.id
        }).populate("items.product");

        res.status(200).json({
            message: "User orders fetched successfully",
            count: orders.length,
            orders
        });

    } catch (error) {

        res.status(500).json({
            message: "Error fetching user orders",
            error: error.message
        });
    }
};


// Get Single Order Details
const getSingleOrder = async (req, res) => {
    try {

        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id
        }).populate("items.product");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order details fetched successfully",
            order
        });

    } catch (error) {

        res.status(500).json({
            message: "Error fetching order details",
            error: error.message
        });
    }
};


// Admin Get Single Order
const getAdminSingleOrder = async (req, res) => {
    try {

        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await Order.findById(orderId)
            .populate("user", "fullName email")
            .populate("items.product", "name price");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Admin order details fetched successfully",
            order
        });

    } catch (error) {

        res.status(500).json({
            message: "Error fetching admin order details",
            error: error.message
        });
    }
};


// Get Order Status History
const getOrderStatusHistory = async (req, res) => {
    try {

        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id
        }).select("status statusHistory");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order status history fetched successfully",
            currentStatus: order.status,
            statusHistory: order.statusHistory
        });

    } catch (error) {

        res.status(500).json({
            message: "Error fetching order status history",
            error: error.message
        });
    }
};


// Cancel Order
const cancelOrder = async (req, res) => {
    try {

        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (order.status !== "pending") {
            return res.status(400).json({
                message: "Only pending orders can be cancelled"
            });
        }

        if (!order.statusHistory) {
            order.statusHistory = [];
        }

        order.statusHistory.push({
            status: "cancelled"
        });

        order.status = "cancelled";

        await order.save();

        res.status(200).json({
            message: "Order cancelled successfully",
            order
        });

    } catch (error) {

        res.status(500).json({
            message: "Error cancelling order",
            error: error.message
        });
    }
};


// Admin Update Order Status
const updateOrderStatus = async (req, res) => {
    try {

        const { orderId } = req.params;
        const { status, cashCollected } = req.body;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const allowedStatuses = [
            "pending",
            "confirmed",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const allowedTransitions = {
            pending: ["confirmed", "cancelled"],
            confirmed: ["shipped", "cancelled"],
            shipped: ["delivered"],
            delivered: [],
            cancelled: []
        };

        if (!allowedTransitions[order.status].includes(status)) {
            return res.status(400).json({
                message: `Cannot change order status from ${order.status} to ${status}`
            });
        }

        // COD Cash Collection Confirmation
        if (
            status === "delivered" &&
            order.paymentMethod === "COD" &&
            cashCollected !== true
        ) {
            return res.status(400).json({
                message: "Please confirm that cash has been collected"
            });
        }

        // Update Payment Status
        if (status === "delivered") {
            order.paymentStatus = "Paid";
        }

        if (!order.statusHistory) {
            order.statusHistory = [];
        }

        order.statusHistory.push({
            status: status
        });

        order.status = status;

        await order.save();

        res.status(200).json({
            message: "Order status updated successfully",
            order
        });

    } catch (error) {

        res.status(500).json({
            message: "Error updating order status",
            error: error.message
        });
    }
};


// Admin Get All Orders
const getAllOrders = async (req, res) => {
    try {

        const orders = await Order.find()
            .populate("user", "fullName email")
            .populate("items.product", "name price")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "All orders fetched successfully",
            totalOrders: orders.length,
            orders
        });

    } catch (error) {

        res.status(500).json({
            message: "Error fetching orders",
            error: error.message
        });
    }
};


// Admin Get Order Statistics
const getOrderStatistics = async (req, res) => {
    try {

        const statistics = await Order.aggregate([
            {
                $group: {
                    _id: null,

                    totalOrders: {
                        $sum: 1
                    },

                    pendingOrders: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "pending"] }, 1, 0]
                        }
                    },

                    confirmedOrders: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0]
                        }
                    },

                    shippedOrders: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "shipped"] }, 1, 0]
                        }
                    },

                    deliveredOrders: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "delivered"] }, 1, 0]
                        }
                    },

                    cancelledOrders: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0]
                        }
                    },

                    totalRevenue: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "delivered"] },
                                "$totalAmount",
                                0
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalOrders: 1,
                    pendingOrders: 1,
                    confirmedOrders: 1,
                    shippedOrders: 1,
                    deliveredOrders: 1,
                    cancelledOrders: 1,
                    totalRevenue: 1
                }
            }
        ]);

        res.status(200).json({
            message: "Order statistics fetched successfully",
            statistics: statistics[0] || {
                totalOrders: 0,
                pendingOrders: 0,
                confirmedOrders: 0,
                shippedOrders: 0,
                deliveredOrders: 0,
                cancelledOrders: 0,
                totalRevenue: 0
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Error fetching order statistics",
            error: error.message
        });
    }
};


module.exports = {
    placeOrder,
    getUserOrders,
    getSingleOrder,
    cancelOrder,
    updateOrderStatus,
    getAllOrders,
    getOrderStatusHistory,
    getOrderStatistics,
    getAdminSingleOrder
};
