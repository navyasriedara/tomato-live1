const DeliveryPartner = require("../models/DeliveryPartner");

// 1. Register a delivery partner
const registerDeliveryPartner = async (req, res) => {
    try {
        const { name, phone, email, vehicleType, vehicleNumber } = req.body;

        if (!name || !phone || !email || !vehicleType || !vehicleNumber) {
            return res.status(400).json({ message: "Please fill all fields" });
        }

        const existingPartner = await DeliveryPartner.findOne({
            $or: [{ email }, { phone }, { vehicleNumber }]
        });

        if (existingPartner) {
            return res.status(400).json({
                message: "Delivery partner already exists"
            });
        }

        const partner = await DeliveryPartner.create({
            name,
            phone,
            email,
            vehicleType,
            vehicleNumber
        });

        res.status(201).json({
            message: "Delivery partner registered successfully",
            partner
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Get all delivery partners
const getAllDeliveryPartners = async (req, res) => {
    try {
        const partners = await DeliveryPartner.find();

        res.status(200).json({
            count: partners.length,
            partners
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Get available delivery partners
const getAvailableDeliveryPartners = async (req, res) => {
    try {
        const partners = await DeliveryPartner.find({
            isAvailable: true,
            isActive: true
        });

        res.status(200).json({
            count: partners.length,
            partners
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Update partner availability
const updatePartnerAvailability = async (req, res) => {
    try {
        const { isAvailable } = req.body;

        if (typeof isAvailable !== "boolean") {
            return res.status(400).json({
                message: "isAvailable must be true or false"
            });
        }

        const partner = await DeliveryPartner.findByIdAndUpdate(
            req.params.id,
            { isAvailable },
            { new: true, runValidators: true }
        );

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        res.status(200).json({
            message: "Availability updated successfully",
            partner
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 5. Update delivery partner details
const updateDeliveryPartner = async (req, res) => {
    try {
        const partner = await DeliveryPartner.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        res.status(200).json({
            message: "Delivery partner updated successfully",
            partner
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 6. Delete delivery partner
const deleteDeliveryPartner = async (req, res) => {
    try {
        const partner = await DeliveryPartner.findByIdAndDelete(req.params.id);

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        res.status(200).json({
            message: "Delivery partner deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerDeliveryPartner,
    getAllDeliveryPartners,
    getAvailableDeliveryPartners,
    updatePartnerAvailability,
    updateDeliveryPartner,
    deleteDeliveryPartner
};
