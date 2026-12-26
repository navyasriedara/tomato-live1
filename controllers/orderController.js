
const Order = require("../models/Order");
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

// 1. Place Order
const placeOrder = async (req, res) => {
    try {
        const { restaurant, items, deliveryAddress } = req.body;

        // Use authenticated user's ID
        const user = req.user.id;

        if (!restaurant || !Array.isArray(items) ||
            items.length === 0 || !deliveryAddress) {
            return res.status(400).json({
                message: "Please provide all required order details"
            });
        }

        const restaurantExists = await Restaurant.findById(restaurant);

        if (!restaurantExists) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const food = await Food.findById(item.food);

            if (!food || food.restaurant.toString() !== restaurant) {
                return res.status(400).json({
                    message: "Invalid food item for this restaurant"
                });
            }

            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    message: "Quantity must be a positive whole number"
                });
            }

            totalAmount += food.price * item.quantity;

            orderItems.push({
                food: food._id,
                quantity: item.quantity,
                price: food.price
            });
        }

        const order = await Order.create({
            user,
            restaurant,
            items: orderItems,
            totalAmount,
            deliveryAddress
        });

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get All Orders - Admin Only
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .populate("restaurant", "name")
            .populate("items.food", "name price");

        res.status(200).json({
            message: "Orders fetched successfully",
            orders
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. Get Logged-in User's Orders
const getOrdersByUser = async (req, res) => {
    try {
        const userId = req.user.id;

        const orders = await Order.find({ user: userId })
            .populate("items.food", "name price")
            .populate("restaurant", "name");

        res.status(200).json({
            message: "User orders fetched successfully",
            orders
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. Update Order Status - Admin Only
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Preparing",
            "Out for Delivery",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order status updated successfully",
            order
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    placeOrder,
    getOrders,
    getOrdersByUser,
    updateOrderStatus
};