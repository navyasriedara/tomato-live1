
const Delivery = require("../models/Delivery");
const DeliveryPartner = require("../models/DeliveryPartner");
const Order = require("../models/Order");
const mongoose = require("mongoose");

// 1. Assign Delivery Partner
const assignDelivery = async (req, res) => {
    let assignedPartner = null;

    try {
        const { order, deliveryPartnerId, deliveryAddress } = req.body;

        if (!order || !deliveryPartnerId || !deliveryAddress) {
            return res.status(400).json({
                message: "Please provide order, deliveryPartnerId and deliveryAddress"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(order) ||
            !mongoose.Types.ObjectId.isValid(deliveryPartnerId)
        ) {
            return res.status(400).json({
                message: "Invalid order ID or delivery partner ID"
            });
        }

        const orderExists = await Order.findById(order);

        if (!orderExists) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const existingDelivery = await Delivery.findOne({ order });

        if (existingDelivery) {
            return res.status(400).json({
                message: "Delivery already assigned to this order"
            });
        }

        // Find and reserve an available partner
        assignedPartner = await DeliveryPartner.findOneAndUpdate(
            {
                _id: deliveryPartnerId,
                isAvailable: true,
                isActive: true
            },
            {
                isAvailable: false
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!assignedPartner) {
            return res.status(400).json({
                message: "Delivery partner not found, inactive or unavailable"
            });
        }

        try {
            const delivery = await Delivery.create({
                order,
                deliveryPartner: assignedPartner.name,
                deliveryPartnerId: assignedPartner._id,
                phone: assignedPartner.phone,
                deliveryAddress
            });

            return res.status(201).json({
                message: "Delivery partner assigned successfully",
                delivery
            });
        } catch (error) {
            // Restore availability if delivery creation fails
            await DeliveryPartner.findByIdAndUpdate(
                assignedPartner._id,
                { isAvailable: true }
            );
            throw error;
        }

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get All Deliveries
const getDeliveries = async (req, res) => {
    try {
        const deliveries = await Delivery.find()
            .populate("order")
            .populate("deliveryPartnerId");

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

// 3. Update Delivery Status
const updateDeliveryStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Assigned",
            "Picked Up",
            "Out for Delivery",
            "Delivered"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid delivery status"
            });
        }

        const delivery = await Delivery.findById(req.params.id);

        if (!delivery) {
            return res.status(404).json({
                message: "Delivery not found"
            });
        }

        delivery.status = status;
        await delivery.save();

        // Make partner available after delivery is completed
        if (delivery.deliveryPartnerId) {
            await DeliveryPartner.findByIdAndUpdate(
                delivery.deliveryPartnerId,
                { isAvailable: status === "Delivered" }
            );
        }

        res.status(200).json({
            message: "Delivery status updated successfully",
            delivery
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
module.exports = {
    assignDelivery,
    getDeliveries,
    updateDeliveryStatus
};