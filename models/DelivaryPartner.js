const mongoose = require("mongoose");

const deliveryPartnerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        vehicleType: {
            type: String,
            enum: ["Bike", "Scooter", "Cycle"],
            required: true
        },
        vehicleNumber: {
            type: String,
            required: true,
            unique: true,
            uppercase: true
        },
        isAvailable: {
            type: Boolean,
            default: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("DeliveryPartner", deliveryPartnerSchema);