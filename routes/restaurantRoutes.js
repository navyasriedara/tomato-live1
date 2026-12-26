
const express = require("express");
const router = express.Router();

const {
    addRestaurant,
    getRestaurants,
    getRestaurantById,
    searchRestaurantByName,
    filterRestaurantByLocation
} = require("../controllers/restaurantController");

const protectAdmin = require("../middleware/adminMiddleware");

// Public routes - customers can browse restaurants
router.get("/search", searchRestaurantByName);
router.get("/filter/location", filterRestaurantByLocation);
router.get("/", getRestaurants);
router.get("/:id", getRestaurantById);

// Admin only - add restaurant
router.post("/add", protectAdmin, addRestaurant);
module.exports = router;