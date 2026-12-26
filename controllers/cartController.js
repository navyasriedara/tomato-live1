
const Cart = require("../models/Cart");
const Food = require("../models/Food");

// 1. Add Food to Cart
const addToCart = async (req, res) => {
    try {
        const { foodId, quantity } = req.body;
        const userId = req.user.id;

        if (!foodId) {
            return res.status(400).json({
                message: "Food ID is required"
            });
        }

        const food = await Food.findById(foodId);

        if (!food || !food.isAvailable) {
            return res.status(404).json({
                message: "Food not found or unavailable"
            });
        }

        const itemQuantity = Number(quantity ?? 1);

        if (!Number.isInteger(itemQuantity) || itemQuantity < 1) {
            return res.status(400).json({
                message: "Quantity must be a positive whole number"
            });
        }

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({ user: userId, items: [] });
        }

        const existingItem = cart.items.find(
            item => item.food.toString() === foodId
        );

        if (existingItem) {
            existingItem.quantity += itemQuantity;
        } else {
            cart.items.push({
                food: foodId,
                quantity: itemQuantity
            });
        }

        await cart.save();

        res.status(200).json({
            message: "Food added to cart successfully",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. View Cart
const getCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await Cart.findOne({ user: userId })
            .populate("items.food");

        if (!cart) {
            return res.status(200).json({
                message: "Your cart is empty",
                cart: { items: [] }
            });
        }

        res.status(200).json({
            message: "Cart fetched successfully",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Update Cart Quantity
const updateCartQuantity = async (req, res) => {
    try {
        const { foodId, quantity } = req.body;
        const userId = req.user.id;

        const newQuantity = Number(quantity);

        if (!foodId ||
            !Number.isInteger(newQuantity) || newQuantity < 1) {
            return res.status(400).json({
                message: "Valid food ID and quantity are required"
            });
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item.food.toString() === foodId
        );

        if (!item) {
            return res.status(404).json({
                message: "Food not found in cart"
            });
        }

        item.quantity = newQuantity;
        await cart.save();

        res.status(200).json({
            message: "Cart quantity updated successfully",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Remove Food from Cart
const removeFromCart = async (req, res) => {
    try {
        const { foodId } = req.body;
        const userId = req.user.id;

        if (!foodId) {
            return res.status(400).json({
                message: "Food ID is required"
            });
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            item => item.food.toString() !== foodId
        );

        await cart.save();

        res.status(200).json({
            message: "Food removed from cart successfully",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 5. Clear Cart
const clearCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }
        cart.items = [];
        await cart.save();
        res.status(200).json({
            message: "Cart cleared successfully",
            cart
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
module.exports = {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
};