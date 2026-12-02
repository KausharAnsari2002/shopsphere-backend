
const User = require("../models/User");

// Get All Users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        const totalUsers = users.filter(
            user => user.role === "user"
        ).length;

        return res.status(200).json({
            message: "Users fetched successfully",
            count: totalUsers,
            users
        });

    } catch (error) {
        console.error("Get Users Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// Change User Role
const changeUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user._id.toString() === req.user.id) {
            return res.status(403).json({
                message: "You cannot change your own role"
            });
        }

        user.role = role;
        await user.save();

        return res.status(200).json({
            message: "User role updated successfully",
            user
        });

    } catch (error) {
        console.error("Change Role Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// Delete User
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user._id.toString() === req.user.id) {
            return res.status(403).json({
                message: "You cannot delete your own account"
            });
        }

        await User.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        console.error("Delete User Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// Block / Unblock User
const toggleUserBlock = async (req, res) => {
    try {
        const { isBlocked } = req.body;

        // Validate requested status
        if (typeof isBlocked !== "boolean") {
            return res.status(400).json({
                message: "Please provide isBlocked as true or false"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                message: "Admin accounts cannot be blocked"
            });
        }

        // Set explicit block status
        user.isBlocked = isBlocked;

        await user.save();

        return res.status(200).json({
            message: user.isBlocked
                ? "User blocked successfully"
                : "User unblocked successfully",

            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isBlocked: user.isBlocked
            }
        });

    } catch (error) {
        console.error("Block User Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// Export Controllers
module.exports = {
    getAllUsers,
    changeUserRole,
    deleteUser,
    toggleUserBlock
};
