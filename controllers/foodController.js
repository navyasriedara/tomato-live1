
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const mongoose = require("mongoose");

// 1. Add Food Item - Admin Only
const addFood = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            category,
            image,
            restaurant
        } = req.body;

        if (
            typeof name !== "string" || !name.trim() ||
            price === undefined ||
            typeof category !== "string" || !category.trim() ||
            !mongoose.Types.ObjectId.isValid(restaurant)
        ) {
            return res.status(400).json({
                message: "Please provide valid name, price, category and restaurant ID"
            });
        }

        const foodPrice = Number(price);

        if (!Number.isFinite(foodPrice) || foodPrice < 0) {
            return res.status(400).json({
                message: "Please provide a valid food price"
            });
        }

        const restaurantExists = await Restaurant.findById(restaurant);

        if (!restaurantExists) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        const food = await Food.create({
            name: name.trim(),
            description,
            price: foodPrice,
            category: category.trim(),
            image,
            restaurant
        });

        res.status(201).json({
            message: "Food item added successfully",
            food
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get All Food Items - Public
const getFoods = async (req, res) => {
    try {
        const foods = await Food.find()
            .populate("restaurant", "name");

        res.status(200).json({
            message: "Food items fetched successfully",
            count: foods.length,
            foods
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. Get Food Items By Restaurant - Public
const getFoodsByRestaurant = async (req, res) => {
    try {
        const { restaurantId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        const foods = await Food.find({
            restaurant: restaurantId
        }).populate("restaurant", "name");

        res.status(200).json({
            message: "Restaurant food items fetched successfully",
            count: foods.length,
            foods
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. Update Food Item - Admin Only
const updateFood = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "category",
            "image",
            "isAvailable"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Please provide food details to update"
            });
        }

        if (updates.name !== undefined) {
            if (typeof updates.name !== "string" || !updates.name.trim()) {
                return res.status(400).json({
                    message: "Food name cannot be empty"
                });
            }
            updates.name = updates.name.trim();
        }

        if (updates.category !== undefined) {
            if (typeof updates.category !== "string" || !updates.category.trim()) {
                return res.status(400).json({
                    message: "Food category cannot be empty"
                });
            }
            updates.category = updates.category.trim();
        }

        if (updates.price !== undefined) {
            const price = Number(updates.price);

            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    message: "Please provide a valid food price"
                });
            }

            updates.price = price;
        }

        const food = await Food.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

        if (!food) {
            return res.status(404).json({
                message: "Food item not found"
            });
        }

        res.status(200).json({
            message: "Food item updated successfully",
            food
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 5. Delete Food Item - Admin Only
const deleteFood = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

        const food = await Food.findByIdAndDelete(id);

        if (!food) {
            return res.status(404).json({
                message: "Food item not found"
            });
        }

        res.status(200).json({
            message: "Food item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 6. Search Food By Name - Public
const searchFoodByName = async (req, res) => {
    try {
        const { name } = req.query;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Please provide a food name to search"
            });
        }

        const foods = await Food.find({
            name: {
                $regex: name.trim(),
                $options: "i"
            }
        }).populate("restaurant", "name");

        res.status(200).json({
            message: "Food search completed successfully",
            count: foods.length,
            foods
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 7. Filter Food By Category - Public
const filterFoodByCategory = async (req, res) => {
    try {
        const { category } = req.query;

        if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
                message: "Please provide a food category"
            });
        }

        const foods = await Food.find({
            category: {
                $regex: category.trim(),
                $options: "i"
            }
        }).populate("restaurant", "name");

        res.status(200).json({
            message: "Food filtered by category successfully",
            count: foods.length,
            foods
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 8. Filter Food By Price Range - Public
const filterFoodByPrice = async (req, res) => {
    try {
        const { minPrice, maxPrice } = req.query;

        if (
            typeof minPrice !== "string" ||
            typeof maxPrice !== "string" ||
            minPrice.trim() === "" ||
            maxPrice.trim() === ""
        ) {
            return res.status(400).json({
                message: "Please provide minimum and maximum prices"
            });
        }

        const minimum = Number(minPrice);
        const maximum = Number(maxPrice);

        if (
            !Number.isFinite(minimum) ||
            !Number.isFinite(maximum) ||
            minimum < 0 ||
            maximum < minimum
        ) {
            return res.status(400).json({
                message: "Please provide a valid price range"
            });
        }

        const foods = await Food.find({
            price: {
                $gte: minimum,
                $lte: maximum
            }
        }).populate("restaurant", "name");

        res.status(200).json({
            message: "Food filtered by price successfully",
            count: foods.length,
            foods
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
module.exports = {
    addFood,
    getFoods,
    getFoodsByRestaurant,
    updateFood,
    deleteFood,
    searchFoodByName,
    filterFoodByCategory,
    filterFoodByPrice
};