
const express = require("express");
const router = express.Router();

const {
    addReview,
    getAllReviews,
    getReviewsByRestaurant,
    getReviewsByFood,
    updateReview,
    deleteReview,
    getRestaurantAverageRating
} = require("../controllers/reviewController");

const protectUser = require("../middleware/userMiddleware");
const protectAdmin = require("../middleware/adminMiddleware");

// Add review - logged-in users only
router.post("/add", protectUser, addReview);

// View all reviews - admin only
router.get("/", protectAdmin, getAllReviews);

// Public review viewing
router.get("/restaurant/:restaurantId", getReviewsByRestaurant);
router.get("/food/:foodId", getReviewsByFood);
router.get("/restaurant/:restaurantId/average", getRestaurantAverageRating);

// Update and delete reviews - logged-in users only
router.put("/:id", protectUser, updateReview);
router.delete("/:id", protectUser, deleteReview);
module.exports = router;