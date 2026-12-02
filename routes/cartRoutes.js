
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
} = require("../controllers/cartController");



// Add Product to Cart
router.post("/add", authMiddleware, addToCart);

// Get User Cart
router.get("/", authMiddleware, getCart);

// Clear Cart
router.delete("/clear", authMiddleware, clearCart);

// Update Product Quantity
router.put("/:productId", authMiddleware, updateCartQuantity);

// Remove Product From Cart
router.delete("/:productId", authMiddleware, removeFromCart);

module.exports = router;
