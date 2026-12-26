
const express = require("express");
const router = express.Router();

const {
    createPayment,
    getPayments,
    updatePaymentStatus
} = require("../controllers/paymentController");

const protectUser = require("../middleware/userMiddleware");
const protectAdmin = require("../middleware/adminMiddleware");

// Create payment - logged-in users only
router.post("/create", protectUser, createPayment);

// View all payments - admin only
router.get("/", protectAdmin, getPayments);

// Update payment status - admin only
router.put("/:id/status", protectAdmin, updatePaymentStatus);

module.exports = router;