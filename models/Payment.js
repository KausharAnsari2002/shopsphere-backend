
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({

    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentMethod: {
        type: String,
        enum: ["COD", "Card", "UPI", "NetBanking"],
        required: true
    },

    paymentStatus: {
        type: String,
        enum: ["Pending", "Completed", "Failed", "Refunded"],
        default: "Pending"
    },

    transactionId: {
        type: String,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema);
