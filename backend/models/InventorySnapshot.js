const mongoose = require("mongoose");

const inventorySnapshotSchema = new mongoose.Schema(
    {
        productId: {
            type: String,
            required: true,
            index: true
        },
        stockLevel: {
            type: Number,
            required: true,
            min: 0
        },
        demandVelocity: {
            type: Number,
            required: true,
            min: 0
        },
        triggerType: {
        type: String,
        enum: [
                "LOW_STOCK",
                "DEMAND_SPIKE",
                "LOW_STOCK_AND_DEMAND_SPIKE",
                "NONE"
            ],
            default: "NONE"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "InventorySnapshot",
    inventorySnapshotSchema
);