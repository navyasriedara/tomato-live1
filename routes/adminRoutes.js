
const express = require("express");
const router = express.Router();

const {
    registerAdmin,
    loginAdmin,
    getAdminDashboard,
    getAllUsers,
    getAllOrders,
    getAllPayments,
    getAllDeliveries,
    getAllDeliveryPartners,
    addRestaurantByAdmin,
    updateRestaurantByAdmin,
    deleteRestaurantByAdmin,
    getAllRestaurantsByAdmin,
    addFoodByAdmin,
    getAllFoodsByAdmin,
    updateFoodByAdmin,
    deleteFoodByAdmin
} = require("../controllers/adminController");

const protectAdmin = require("../middleware/adminMiddleware");

// Admin authentication
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Admin dashboard
router.get("/dashboard", protectAdmin, getAdminDashboard);

// User management
router.get("/users", protectAdmin, getAllUsers);

// Order management
router.get("/orders", protectAdmin, getAllOrders);

// Payment management
router.get("/payments", protectAdmin, getAllPayments);

// Delivery management
router.get("/deliveries", protectAdmin, getAllDeliveries);

// Delivery partner management
router.get("/delivery-partners", protectAdmin, getAllDeliveryPartners);
// Restaurant management
router.post("/restaurants", protectAdmin, addRestaurantByAdmin);
router.get("/restaurants", protectAdmin, getAllRestaurantsByAdmin);
router.put("/restaurants/:id", protectAdmin, updateRestaurantByAdmin);
router.delete("/restaurants/:id", protectAdmin, deleteRestaurantByAdmin);

// Food management
router.post("/foods", protectAdmin, addFoodByAdmin);
router.get("/foods", protectAdmin, getAllFoodsByAdmin);
router.put("/foods/:id", protectAdmin, updateFoodByAdmin);
router.delete("/foods/:id", protectAdmin, deleteFoodByAdmin);

module.exports = router;