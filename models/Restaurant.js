
const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        address: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        image: {
            type: String,
            default: ""
        },

        cuisine: {
            type: [String],
            default: []
        },

        isOpen: {
            type: Boolean,
            default: true
        },

        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Restaurant", restaurantSchema);
