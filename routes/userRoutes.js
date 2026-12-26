const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    updateUserEmail,
    changeUserPassword,
    deleteUserAccount,
    adminResetUserPassword
} = require("../controllers/userController");

const protectUser = require("../middleware/userMiddleware");
const protectAdmin = require("../middleware/adminMiddleware");

// User Authentication
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected User Profile Management
router.get("/profile/:id", protectUser, getUserProfile);
router.put("/profile/:id", protectUser, updateUserProfile);
router.put("/email/:id", protectUser, updateUserEmail);
router.put("/change-password/:id", protectUser, changeUserPassword);
router.delete("/profile/:id", protectUser, deleteUserAccount);

// Admin Password Reset
router.put(
    "/admin-reset-password/:id",
    protectAdmin,
    adminResetUserPassword
);

module.exports = router;