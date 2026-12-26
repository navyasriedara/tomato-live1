
const Admin = require("../models/Admin");
const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Delivery = require("../models/Delivery");
const DeliveryPartner = require("../models/DeliveryPartner");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 1. Admin Registration
const registerAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide all admin details"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingAdmin = await Admin.findOne({
            email: normalizedEmail
        });

        if (existingAdmin) {
            return res.status(400).json({
                message: "Admin already exists"
            });
        }

        const admin = await Admin.create({
            name,
            email: normalizedEmail,
            password
        });

        res.status(201).json({
            message: "Admin registered successfully",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Admin Login
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const admin = await Admin.findOne({
            email: normalizedEmail
        });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT_SECRET is missing in environment variables"
            });
        }

        const token = jwt.sign(
            {
                id: admin._id.toString(),
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            message: "Admin login successful",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. Admin Dashboard
const getAdminDashboard = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalRestaurants = await Restaurant.countDocuments();
        const totalFoods = await Food.countDocuments();
        const totalOrders = await Order.countDocuments();
        const totalPayments = await Payment.countDocuments();
        const totalDeliveries = await Delivery.countDocuments();
        const totalDeliveryPartners = await DeliveryPartner.countDocuments();

        res.status(200).json({
            message: "Admin dashboard data",
            totalUsers,
            totalRestaurants,
            totalFoods,
            totalOrders,
            totalPayments,
            totalDeliveries,
            totalDeliveryPartners
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. Get All Users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Users fetched successfully",
            count: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 5. Get All Orders
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .populate("restaurant", "name")
            .populate("items.food", "name price")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Orders fetched successfully",
            count: orders.length,
            orders
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 6. Get All Payments
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("order")
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Payments fetched successfully",
            count: payments.length,
            payments
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 7. Get All Deliveries
const getAllDeliveries = async (req, res) => {
    try {
        const deliveries = await Delivery.find()
            .populate("order")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Deliveries fetched successfully",
            count: deliveries.length,
            deliveries
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 8. Get All Delivery Partners
const getAllDeliveryPartners = async (req, res) => {
    try {
        const deliveryPartners = await DeliveryPartner.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Delivery partners fetched successfully",
            count: deliveryPartners.length,
            deliveryPartners
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 9. Add Restaurant
const addRestaurantByAdmin = async (req, res) => {
    try {
        const {
            name,
            description,
            address,
            phone,
            image,
            cuisine,
            isOpen
        } = req.body;

        if (!name || !address || !phone) {
            return res.status(400).json({
                message: "Name, address and phone are required"
            });
        }

        const restaurant = await Restaurant.create({
            name,
            description,
            address,
            phone,
            image,
            cuisine,
            isOpen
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

// 10. Update Restaurant
const updateRestaurantByAdmin = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        res.status(200).json({
            message: "Restaurant updated successfully",
            restaurant
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 11. Delete Restaurant
const deleteRestaurantByAdmin = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByIdAndDelete(
            req.params.id
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        res.status(200).json({
            message: "Restaurant deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 12. Get All Restaurants
const getAllRestaurantsByAdmin = async (req, res) => {
    try {
        const restaurants = await Restaurant.find()
            .sort({ createdAt: -1 });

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

// 13. Add Food
const addFoodByAdmin = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            category,
            image,
            restaurant,
            isAvailable
        } = req.body;

        if (
            !name ||
            price === undefined ||
            !category ||
            !restaurant
        ) {
            return res.status(400).json({
                message: "Name, price, category and restaurant are required"
            });
        }

        const food = await Food.create({
            name,
            description,
            price,
            category,
            image,
            restaurant,
            isAvailable
        });

        res.status(201).json({
            message: "Food added successfully",
            food
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 14. Get All Foods
const getAllFoodsByAdmin = async (req, res) => {
    try {
        const foods = await Food.find()
            .populate("restaurant", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Foods fetched successfully",
            count: foods.length,
            foods
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 15. Update Food
const updateFoodByAdmin = async (req, res) => {
    try {
        const food = await Food.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        res.status(200).json({
            message: "Food updated successfully",
            food
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 16. Delete Food
const deleteFoodByAdmin = async (req, res) => {
    try {
        const food = await Food.findByIdAndDelete(
            req.params.id
        );

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        res.status(200).json({
            message: "Food deleted successfully",
            food
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Export All Admin Functions
module.exports = {
    registerAdmin,
    loginAdmin,
    getAdminDashboard,
    getAllUsers,
    getAllOrders,
    getAllPayments,
    getAllDeliveries,
    getAllDeliveryPartners,
    addRestaurantByAdmin,
    updateRestaurantByAdmin,
    deleteRestaurantByAdmin,
    getAllRestaurantsByAdmin,
    addFoodByAdmin,
    getAllFoodsByAdmin,
    updateFoodByAdmin,
    deleteFoodByAdmin
};