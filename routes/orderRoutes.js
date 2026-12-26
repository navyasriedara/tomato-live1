
const express = require("express");
const router = express.Router();

const {
    placeOrder,
    getOrders,
    getOrdersByUser,
    updateOrderStatus
} = require("../controllers/orderController");

const protectUser = require("../middleware/userMiddleware");
const protectAdmin = require("../middleware/adminMiddleware");

// Place order - User only
router.post("/", protectUser, placeOrder);

// Get all orders - Admin only
router.get("/", protectAdmin, getOrders);

// Get own orders - User only
router.get("/user/:userId", protectUser, getOrdersByUser);

// Update order status - Admin only
router.put("/:id/status", protectAdmin, updateOrderStatus);

module.exports = router;