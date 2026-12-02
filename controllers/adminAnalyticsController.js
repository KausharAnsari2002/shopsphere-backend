
const Order = require("../models/Order");
const User = require("../models/User");

// Get selected month and year date range
const getDateRange = (req) => {

    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (
        !Number.isInteger(month) || month < 1 || month > 12 ||
        !Number.isInteger(year) || year < 2000 || year > 2100
    ) {
        throw new Error("Invalid month or year");
    }

    return {
        startDate: new Date(year, month - 1, 1),
        endDate: new Date(year, month, 1)
    };
};


// 1. Reports Summary
const getReportSummary = async (req, res) => {
    try {

        const { startDate, endDate } = getDateRange(req);

        const dateFilter = {
            createdAt: {
                $gte: startDate,
                $lt: endDate
            }
        };

        const [revenueData, totalOrders, totalCustomers] =
            await Promise.all([

                // Revenue from delivered orders
                Order.aggregate([
                    {
                        $match: {
                            ...dateFilter,
                            status: "delivered"
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            totalRevenue: { $sum: "$totalAmount" },
                            deliveredOrders: { $sum: 1 }
                        }
                    }
                ]),

                // Exclude cancelled orders
                Order.countDocuments({
                    ...dateFilter,
                    status: { $ne: "cancelled" }
                }),

                // Unique customers with non-cancelled orders
                Order.distinct("user", {
                    ...dateFilter,
                    status: { $ne: "cancelled" }
                })
            ]);

        const totalRevenue = revenueData[0]?.totalRevenue || 0;
        const deliveredOrders = revenueData[0]?.deliveredOrders || 0;

        return res.status(200).json({
            message: "Report summary fetched successfully",
            overview: {
                totalRevenue,
                totalOrders,
                totalCustomers: totalCustomers.length,
                averageOrderValue: deliveredOrders
                    ? totalRevenue / deliveredOrders
                    : 0
            }
        });

    } catch (error) {

        console.error("Report Summary Error:", error);

        return res.status(500).json({
            message: "Error fetching report summary",
            error: error.message
        });
    }
};


// 2. Sales Report
const getSalesReport = async (req, res) => {
    try {

        const { startDate, endDate } = getDateRange(req);

        const sales = await Order.aggregate([

            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate
                    },
                    status: "delivered"
                }
            },

            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$createdAt"
                        }
                    },
                    totalSales: {
                        $sum: "$totalAmount"
                    },
                    totalOrders: {
                        $sum: 1
                    }
                }
            },

            {
                $sort: { _id: 1 }
            },

            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    totalSales: 1,
                    totalOrders: 1
                }
            }

        ]);

        return res.status(200).json({
            message: "Sales report fetched successfully",
            sales
        });

    } catch (error) {

        console.error("Sales Report Error:", error);

        return res.status(500).json({
            message: "Error fetching sales report",
            error: error.message
        });
    }
};


// 3. Best Selling Products
const getBestSellingProducts = async (req, res) => {
    try {

        const { startDate, endDate } = getDateRange(req);

        const products = await Order.aggregate([

            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate
                    },
                    status: "delivered"
                }
            },

            {
                $unwind: "$items"
            },

            {
                $group: {
                    _id: "$items.product",

                    totalQuantitySold: {
                        $sum: "$items.quantity"
                    },

                    totalRevenue: {
                        $sum: {
                            $multiply: [
                                "$items.quantity",
                                "$items.price"
                            ]
                        }
                    }
                }
            },

            {
                $sort: {
                    totalQuantitySold: -1
                }
            },

            {
                $limit: 10
            },

            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "product"
                }
            },

            {
                $unwind: "$product"
            },

            {
                $project: {
                    _id: 0,
                    productId: "$_id",
                    productName: "$product.name",
                    totalQuantitySold: 1,
                    totalRevenue: 1
                }
            }

        ]);

        return res.status(200).json({
            message: "Best-selling products fetched successfully",
            count: products.length,
            products
        });

    } catch (error) {

        console.error("Best Selling Products Error:", error);

        return res.status(500).json({
            message: "Error fetching best-selling products",
            error: error.message
        });
    }
};


// 4. Top Customers
const getTopCustomers = async (req, res) => {
    try {

        const { startDate, endDate } = getDateRange(req);

        const customers = await Order.aggregate([

            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate
                    },
                    status: "delivered"
                }
            },

            {
                $group: {
                    _id: "$user",

                    totalOrders: { $sum: 1 },

                    totalSpent: {
                        $sum: "$totalAmount"
                    }
                }
            },

            {
                $sort: {
                    totalSpent: -1
                }
            },

            {
                $limit: 10
            },

            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "customer"
                }
            },

            {
                $unwind: "$customer"
            },

            {
                $project: {
                    _id: 1,
                    name: "$customer.fullName",
                    totalOrders: 1,
                    totalSpent: 1
                }
            }

        ]);

        return res.status(200).json({
            message: "Top customers fetched successfully",
            customers
        });

    } catch (error) {

        console.error("Top Customers Error:", error);

        return res.status(500).json({
            message: "Error fetching top customers",
            error: error.message
        });
    }
};


// 5. Order Statistics
const getReportOrderStatistics = async (req, res) => {
    try {

        const { startDate, endDate } = getDateRange(req);

        const orderStats = await Order.aggregate([

            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate
                    }
                }
            },

            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            },

            {
                $sort: { count: -1 }
            }

        ]);

        return res.status(200).json({
            message: "Order statistics fetched successfully",
            orderStats
        });

    } catch (error) {

        console.error("Order Statistics Error:", error);

        return res.status(500).json({
            message: "Error fetching order statistics",
            error: error.message
        });
    }
};


// 6. Export CSV
const exportReportsCSV = async (req, res) => {
    try {

        const { startDate, endDate } = getDateRange(req);

        const orders = await Order.aggregate([

            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate
                    }
                }
            },

            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "customer"
                }
            },

            {
                $unwind: {
                    path: "$customer",
                    preserveNullAndEmptyArrays: true
                }
            },

            {
                $project: {
                    orderId: { $toString: "$_id" },
                    customerName: "$customer.fullName",
                    date: "$createdAt",
                    status: 1,
                    paymentStatus: 1,
                    totalAmount: 1
                }
            },

            {
                $sort: { date: -1 }
            }

        ]);

        const escapeCSV = (value) => {
            return `"${String(value ?? "").replace(/"/g, '""')}"`;
        };

        const headers = [
            "Order ID",
            "Customer Name",
            "Date",
            "Order Status",
            "Payment Status",
            "Total Amount"
        ];

        const rows = orders.map((order) => [
            order.orderId,
            order.customerName,
            order.date?.toISOString(),
            order.status,
            order.paymentStatus,
            order.totalAmount
        ]);

        const csv = [
            headers.map(escapeCSV).join(","),
            ...rows.map(row => row.map(escapeCSV).join(","))
        ].join("\n");

        res.setHeader(
            "Content-Type",
            "text/csv; charset=utf-8"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=shop-report.csv"
        );

        return res.status(200).send("\uFEFF" + csv);

    } catch (error) {

        console.error("CSV Export Error:", error);

        return res.status(500).json({
            message: "Error exporting reports",
            error: error.message
        });
    }
};


module.exports = {
    getReportSummary,
    getSalesReport,
    getBestSellingProducts,
    getTopCustomers,
    getReportOrderStatistics,
    exportReportsCSV
};
