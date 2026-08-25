const express = require("express");
const PricingSuggestion = require("../models/PricingSuggestion");
const ReorderSuggestion = require("../models/ReorderSuggestion");
const Product = require("../models/Product");

const router = express.Router();


// =============================
// PRICING APPROVE / REJECT
// =============================

router.patch("/pricing/:id/decision", async (req, res) => {
    try {
        const { id } = req.params;
        const { decision, note } = req.body;

        if (!["APPROVED", "REJECTED"].includes(decision)) {
            return res.status(400).json({
                message: "Decision must be APPROVED or REJECTED"
            });
        }

        const suggestion = await PricingSuggestion.findById(id);

        if (!suggestion) {
            return res.status(404).json({
                message: "Pricing suggestion not found"
            });
        }

        if (suggestion.status !== "PENDING") {
            return res.status(400).json({
                message: "Suggestion has already been decided"
            });
        }

        suggestion.status = decision;
        suggestion.decisionNote = note || null;
        suggestion.decidedAt = new Date();

        await suggestion.save();

        // If approved, update product price
        if (decision === "APPROVED") {
            await Product.findOneAndUpdate(
                { productId: suggestion.productId },
                {
                    currentPrice: suggestion.recommendedPrice
                }
            );
        }

        res.json({
            message: `Pricing suggestion ${decision.toLowerCase()}`,
            suggestion
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to process pricing decision",
            error: error.message
        });
    }
});


// =============================
// REORDER APPROVE / REJECT
// =============================

router.patch("/reorder/:id/decision", async (req, res) => {
    try {
        const { id } = req.params;
        const { decision, note } = req.body;

        if (!["APPROVED", "REJECTED"].includes(decision)) {
            return res.status(400).json({
                message: "Decision must be APPROVED or REJECTED"
            });
        }

        const suggestion = await ReorderSuggestion.findById(id);

        if (!suggestion) {
            return res.status(404).json({
                message: "Reorder suggestion not found"
            });
        }

        if (suggestion.status !== "PENDING") {
            return res.status(400).json({
                message: "Suggestion has already been decided"
            });
        }

        suggestion.status = decision;
        suggestion.decisionNote = note || null;
        suggestion.decidedAt = new Date();

        await suggestion.save();

        // If approved, increase inventory
        if (decision === "APPROVED") {
            await Product.findOneAndUpdate(
                { productId: suggestion.productId },
                {
                    $inc: {
                        stockLevel: suggestion.recommendedQuantity
                    }
                }
            );
        }

        res.json({
            message: `Reorder suggestion ${decision.toLowerCase()}`,
            suggestion
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to process reorder decision",
            error: error.message
        });
    }
});

// =============================
// GET PENDING SUGGESTIONS
// =============================

router.get("/pending", async (req, res) => {
    try {
        const pricingSuggestions = await PricingSuggestion.find({
            status: "PENDING"
        }).sort({ createdAt: -1 });

        const reorderSuggestions = await ReorderSuggestion.find({
            status: "PENDING"
        }).sort({ createdAt: -1 });

        res.json({
            pricingSuggestions,
            reorderSuggestions
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch pending suggestions",
            error: error.message
        });
    }
});

module.exports = router;