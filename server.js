
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// Import Routes
const userRoutes = require("./routes/userRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const foodRoutes = require("./routes/foodRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const deliveryRoutes = require("./routes/deliveryRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const adminRoutes = require("./routes/adminRoutes");
const deliveryPartnerRoutes = require("./routes/deliveryPartnerRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// User Routes
app.use("/api/users", userRoutes);

// Restaurant Routes
app.use("/api/restaurants", restaurantRoutes);

// Food Routes
app.use("/api/foods", foodRoutes);

// Cart Routes
app.use("/api/cart", cartRoutes);

// Order Routes
app.use("/api/orders", orderRoutes);

// Delivery Routes
app.use("/api/deliveries", deliveryRoutes);

// Payment Routes
app.use("/api/payments", paymentRoutes);

// Review Routes
app.use("/api/reviews", reviewRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

// Delivery Partner Routes
app.use("/api/delivery-partners", deliveryPartnerRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Tomato Live Backend is Running!");
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});