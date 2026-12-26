
const express = require("express");
const router = express.Router();

const {
    registerDeliveryPartner,
    getAllDeliveryPartners,
    getAvailableDeliveryPartners,
    updatePartnerAvailability,
    updateDeliveryPartner,
    deleteDeliveryPartner
} = require("../controllers/deliveryPartnerController");

const protectAdmin = require("../middleware/adminMiddleware");

// Admin-only Delivery Partner Management
router.post("/register", protectAdmin, registerDeliveryPartner);

router.get("/", protectAdmin, getAllDeliveryPartners);

router.get("/available", protectAdmin, getAvailableDeliveryPartners);

router.put("/:id/availability", protectAdmin, updatePartnerAvailability);

router.put("/:id", protectAdmin, updateDeliveryPartner);

router.delete("/:id", protectAdmin, deleteDeliveryPartner);

module.exports = router;