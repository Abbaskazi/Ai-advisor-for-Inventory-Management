const mongoose = require("mongoose");

const reorderSuggestionSchema = new mongoose.Schema(
    {
        productId: {
            type: String,
            required: true,
            index: true
        },

        triggerType: {
            type: String,
            required: true,
            enum: [
                "LOW_STOCK",
                "DEMAND_SPIKE",
                "LOW_STOCK_AND_DEMAND_SPIKE"
            ]
        },

        recommendedQuantity: {
            type: Number,
            required: true,
            min: 0
        },

        confidence: {
            type: Number,
            required: true,
            min: 0,
            max: 1
        },

        reasoning: {
            type: String,
            required: true
        },

        source: {
            type: String,
            required: true,
            enum: ["AI", "RULE"]
        },

        status: {
            type: String,
            required: true,
            enum: ["PENDING", "APPROVED", "REJECTED"],
            default: "PENDING"
        },

        decisionNote: {
            type: String,
            default: null
        },

        decidedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "ReorderSuggestion",
    reorderSuggestionSchema
);