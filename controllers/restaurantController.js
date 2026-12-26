
const Restaurant = require("../models/Restaurant");
const mongoose = require("mongoose");

// 1. Add Restaurant - Admin Only
const addRestaurant = async (req, res) => {
    try {
        const {
            name,
            description,
            address,
            phone,
            image,
            cuisine
        } = req.body;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof address !== "string" || !address.trim() ||
            typeof phone !== "string" || !phone.trim()
        ) {
            return res.status(400).json({
                message: "Name, address and phone are required"
            });
        }

        const restaurant = await Restaurant.create({
            name: name.trim(),
            description,
            address: address.trim(),
            phone: phone.trim(),
            image,
            cuisine
        });

        res.status(201).json({
            message: "Restaurant added successfully",
            restaurant
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get All Restaurants - Public
const getRestaurants = async (req, res) => {
    try {
        const restaurants = await Restaurant.find();

        res.status(200).json({
            message: "Restaurants fetched successfully",
            count: restaurants.length,
            restaurants
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. Get Restaurant By ID - Public
const getRestaurantById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        const restaurant = await Restaurant.findById(req.params.id);

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        res.status(200).json({
            message: "Restaurant fetched successfully",
            restaurant
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. Search Restaurants By Name - Public
const searchRestaurantByName = async (req, res) => {
    try {
        const { name } = req.query;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Please provide a restaurant name"
            });
        }

        const restaurants = await Restaurant.find({
            name: {
                $regex: name.trim(),
                $options: "i"
            }
        });

        res.status(200).json({
            message: "Restaurant search completed successfully",
            count: restaurants.length,
            restaurants
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 5. Filter Restaurants By Location - Public
const filterRestaurantByLocation = async (req, res) => {
    try {
        const { location } = req.query;

        if (typeof location !== "string" || !location.trim()) {
            return res.status(400).json({
                message: "Please provide a restaurant location"
            });
        }

        const restaurants = await Restaurant.find({
            address: {
                $regex: location.trim(),
                $options: "i"
            }
        });

        res.status(200).json({
            message: "Restaurants filtered by location successfully",
            count: restaurants.length,
            restaurants
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
module.exports = {
    addRestaurant,
    getRestaurants,
    getRestaurantById,
    searchRestaurantByName,
    filterRestaurantByLocation
};