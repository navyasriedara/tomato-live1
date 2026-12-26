const express = require("express");
const router = express.Router();

const {
    assignDelivery,
    getDeliveries,
    updateDeliveryStatus
} = require("../controllers/deliveryController");

const protectAdmin = require("../middleware/adminMiddleware");

// Admin-only Delivery APIs
router.post("/assign", protectAdmin, assignDelivery);
router.get("/", protectAdmin, getDeliveries);
router.put("/:id/status", protectAdmin, updateDeliveryStatus);
module.exports = router;