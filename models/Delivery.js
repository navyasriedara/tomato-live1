
const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true
        },

        deliveryPartner: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        deliveryPartnerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DeliveryPartner",
            default: null
        },

        status: {
            type: String,
            enum: [
                "Assigned",
                "Picked Up",
                "Out for Delivery",
                "Delivered"
            ],
            default: "Assigned"
        },

        deliveryAddress: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);
module.exports = mongoose.model("Delivery", deliverySchema);