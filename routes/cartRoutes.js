
const express = require("express");
const router = express.Router();

const {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
} = require("../controllers/cartController");

const protectUser = require("../middleware/userMiddleware");

// Protected Cart Routes
router.post("/add", protectUser, addToCart);
router.get("/:userId", protectUser, getCart);
router.put("/update", protectUser, updateCartQuantity);
router.delete("/remove", protectUser, removeFromCart);
router.delete("/clear/:userId", protectUser, clearCart);

module.exports = router;