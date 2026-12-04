
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,registerUserAdmin
} = require("../controllers/authController");

// Register Route
router.post("/register", registerUser);
router.post("/register-admin", registerUserAdmin);

// Login Route
router.post("/login", loginUser);

module.exports = router;
