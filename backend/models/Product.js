const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        productId: {
            type: String,
            required: true,
            unique: true
        },
        sku: {
            type: String,
            required: true,
            unique: true
        },
        name: {
            type: String,
            required: true
        },
        category: {
            type: String,
            required: true,
            enum: ["ELECTRONICS", "APPAREL", "HOME"]
        },
        currentPrice: {
            type: Number,
            required: true,
            min: 0
        },
        stockLevel: {
            type: Number,
            required: true,
            min: 0
        },
        reorderThreshold: {
            type: Number,
            required: true,
            min: 0
        },
        demandVelocity: {
            type: Number,
            required: true,
            min: 0
        },
        status: {
            type: String,
            required: true,
            enum: ["ACTIVE", "PRICE_REVIEW_PENDING", "OUT_OF_STOCK"],
            default: "ACTIVE"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);