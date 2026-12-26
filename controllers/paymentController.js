
const Payment = require("../models/Payment");
const Order = require("../models/Order");

// 1. Create Payment - Logged-in User Only
const createPayment = async (req, res) => {
    try {
        const { order, paymentMethod } = req.body;

        // Get user ID from login token
        const user = req.user.id;

        if (!order || !paymentMethod) {
            return res.status(400).json({
                message: "Please provide all payment details"
            });
        }

        const allowedMethods = ["Cash on Delivery", "UPI", "Card"];

        if (!allowedMethods.includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        const orderExists = await Order.findById(order);

        if (!orderExists) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        // Verify that this order belongs to logged-in user
        if (orderExists.user.toString() !== user) {
            return res.status(403).json({
                message: "You can only pay for your own orders"
            });
        }

        const existingPayment = await Payment.findOne({ order });

        if (existingPayment) {
            return res.status(400).json({
                message: "Payment already exists for this order"
            });
        }

        const payment = await Payment.create({
            order,
            user,
            amount: orderExists.totalAmount,
            paymentMethod
        });

        res.status(201).json({
            message: "Payment created successfully",
            payment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get All Payments - Admin Only
const getPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("order")
            .populate("user", "name email");

        res.status(200).json({
            message: "Payments fetched successfully",
            payments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. Update Payment Status - Admin Only
const updatePaymentStatus = async (req, res) => {
    try {
        const { paymentStatus } = req.body;

        const allowedStatuses = ["Pending", "Paid", "Failed"];

        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                message: "Invalid payment status"
            });
        }

        const payment = await Payment.findByIdAndUpdate(
            req.params.id,
            { paymentStatus },
            { new: true, runValidators: true }
        );

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        res.status(200).json({
            message: "Payment status updated successfully",
            payment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createPayment,
    getPayments,
    updatePaymentStatus
};