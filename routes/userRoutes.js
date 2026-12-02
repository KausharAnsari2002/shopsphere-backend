
const express = require("express");
const router = express.Router();

// Controller
const {
    getAllUsers,
    changeUserRole,
    deleteUser,
    toggleUserBlock
} = require("../controllers/userController");

// Middlewares
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// All routes require Admin authentication
router.use(authMiddleware, adminMiddleware);

// Get All Users
router.get("/", getAllUsers);

// Change User Role
router.patch("/:id/role", changeUserRole);

// Delete User
router.delete("/:id", deleteUser);

// Block / Unblock User
router.patch("/:id/block", toggleUserBlock);

module.exports = router;
