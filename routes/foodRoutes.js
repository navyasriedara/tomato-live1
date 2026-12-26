
const express = require("express");
const router = express.Router();

const {
    addFood,
    getFoods,
    getFoodsByRestaurant,
    updateFood,
    deleteFood,
    searchFoodByName,
    filterFoodByCategory,
    filterFoodByPrice
} = require("../controllers/foodController");

const protectAdmin = require("../middleware/adminMiddleware");

// Search and Filter Routes
router.get("/search", searchFoodByName);
router.get("/filter/category", filterFoodByCategory);
router.get("/filter/price", filterFoodByPrice);

// Public Food Routes
router.get("/", getFoods);
router.get("/restaurant/:restaurantId", getFoodsByRestaurant);

// Admin Food Routes
router.post("/add", protectAdmin, addFood);
router.put("/:id", protectAdmin, updateFood);
router.delete("/:id", protectAdmin, deleteFood);

module.exports = router;
