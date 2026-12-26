
const Review = require("../models/Review");
const mongoose = require("mongoose");

// 1. Add Review
const addReview = async (req, res) => {
    try {
        const { restaurant, food, rating, comment } = req.body;

        // Get user ID from login token
        const user = req.user.id;

        if (!restaurant || rating === undefined) {
            return res.status(400).json({
                message: "Please provide restaurant and rating"
            });
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Rating must be a whole number between 1 and 5"
            });
        }

        const review = await Review.create({
            user,
            restaurant,
            food: food || null,
            rating,
            comment
        });

        res.status(201).json({
            message: "Review added successfully",
            review
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get All Reviews - Admin Only
const getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate("user", "name email")
            .populate("restaurant", "name")
            .populate("food", "name");

        res.status(200).json({
            message: "Reviews fetched successfully",
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. Get Reviews By Restaurant - Public
const getReviewsByRestaurant = async (req, res) => {
    try {
        const reviews = await Review.find({
            restaurant: req.params.restaurantId
        })
            .populate("user", "name")
            .populate("food", "name");

        res.status(200).json({
            message: "Restaurant reviews fetched successfully",
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. Get Reviews By Food - Public
const getReviewsByFood = async (req, res) => {
    try {
        const reviews = await Review.find({
            food: req.params.foodId
        })
            .populate("user", "name")
            .populate("restaurant", "name");

        res.status(200).json({
            message: "Food reviews fetched successfully",
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 5. Update Own Review
const updateReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const userId = req.user.id;

        if (rating === undefined && comment === undefined) {
            return res.status(400).json({
                message: "Please provide rating or comment to update"
            });
        }

        if (
            rating !== undefined &&
            (!Number.isInteger(rating) || rating < 1 || rating > 5)
        ) {
            return res.status(400).json({
                message: "Rating must be a whole number between 1 and 5"
            });
        }

        const review = await Review.findOne({
            _id: req.params.id,
            user: userId
        });

        if (!review) {
            return res.status(404).json({
                message: "Review not found or you are not authorized"
            });
        }

        if (rating !== undefined) {
            review.rating = rating;
        }

        if (comment !== undefined) {
            review.comment = comment;
        }

        await review.save();

        res.status(200).json({
            message: "Review updated successfully",
            review
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 6. Delete Own Review
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!review) {
            return res.status(404).json({
                message: "Review not found or you are not authorized"
            });
        }

        res.status(200).json({
            message: "Review deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 7. Calculate Restaurant Average Rating
const getRestaurantAverageRating = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.restaurantId)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        const result = await Review.aggregate([
            {
                $match: {
                    restaurant: new mongoose.Types.ObjectId(
                        req.params.restaurantId
                    )
                }
            },
            {
                $group: {
                    _id: "$restaurant",
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            message: "Restaurant average rating fetched successfully",
            averageRating: result.length
                ? Number(result[0].averageRating.toFixed(1))
                : 0,
            totalReviews: result.length
                ? result[0].totalReviews
                : 0
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
module.exports = {
    addReview,
    getAllReviews,
    getReviewsByRestaurant,
    getReviewsByFood,
    updateReview,
    deleteReview,
    getRestaurantAverageRating
};