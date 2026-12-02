
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Admin Dashboard
const getAdminDashboard = async (req, res) => {
    try {
        // 1. Total registered users
        const totalUsers = await User.countDocuments();

        // 2. Total products
        const totalProducts = await Product.countDocuments();

        // 3. Total orders
        const totalOrders = await Order.countDocuments();

        // 4. Total revenue from paid orders
        const revenueResult = await Order.aggregate([
            {
                $match: {
                    paymentStatus: "Paid"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$totalAmount"
                    }
                }
            }
        ]);

        const totalRevenue = revenueResult.length > 0
            ? revenueResult[0].totalRevenue
            : 0;

        // 5. Monthly sales for current year
        const currentYear = new Date().getFullYear();

        const monthlySalesResult = await Order.aggregate([
            {
                $match: {
                    paymentStatus: "Paid",
                    createdAt: {
                        $gte: new Date(currentYear, 0, 1),
                        $lt: new Date(currentYear + 1, 0, 1)
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $month: "$createdAt"
                    },
                    revenue: {
                        $sum: "$totalAmount"
                    },
                    orders: {
                        $sum: 1
                    }
                }
            },
            {
                $sort: {
                    _id: 1
                }
            }
        ]);

        // Include all 12 months, even when sales are zero
        const monthlySales = Array.from(
            { length: 12 },
            (_, index) => {
                const monthData = monthlySalesResult.find(
                    item => item._id === index + 1
                );

                return {
                    month: new Date(currentYear, index)
                        .toLocaleString("en-US", { month: "short" }),
                    revenue: monthData ? monthData.revenue : 0,
                    orders: monthData ? monthData.orders : 0
                };
            }
        );

        // 6. Recent five orders
        const recentOrders = await Order.find()
            .populate("user", "fullName email")
            .sort({ createdAt: -1 })
            .limit(5)
            .select("user totalAmount paymentStatus status createdAt");

        // Complete dashboard response
        return res.status(200).json({
            success: true,
            message: "Admin dashboard data fetched successfully",

            dashboard: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue,
                monthlySales,
                recentOrders
            }
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Error fetching admin dashboard data",
            error: error.message
        });
    }
};

module.exports = getAdminDashboard;
