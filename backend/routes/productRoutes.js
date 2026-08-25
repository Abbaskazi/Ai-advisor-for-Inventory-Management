const express = require("express");
const Product = require("../models/Product");

const router = express.Router();
const InventorySnapshot = require("../models/InventorySnapshot");


const RecommendationService = require("../services/RecommendationService");

const recommendationService = new RecommendationService();

router.post("/:productId/orders", async (req, res) => {
    try {
        const { productId } = req.params;

        const product = await Product.findOne({ productId });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (product.stockLevel <= 0) {
            return res.status(400).json({
                message: "Product is out of stock"
            });
        }

        // 1. Update inventory
        product.stockLevel -= 1;
        product.demandVelocity += 1;

        if (product.stockLevel === 0) {
            product.status = "OUT_OF_STOCK";
        }

        await product.save();

        // 2. Detect signals
        const isLowStock =
            product.stockLevel < product.reorderThreshold;

        const isDemandSpike =
            product.demandVelocity > 10;

        let triggerType = "NONE";

        if (isLowStock && isDemandSpike) {
            triggerType = "LOW_STOCK_AND_DEMAND_SPIKE";
        } else if (isLowStock) {
            triggerType = "LOW_STOCK";
        } else if (isDemandSpike) {
            triggerType = "DEMAND_SPIKE";
        }

        // 3. Save inventory snapshot
        await InventorySnapshot.create({
            productId: product.productId,
            stockLevel: product.stockLevel,
            demandVelocity: product.demandVelocity,
            triggerType
        });

        // 4. Generate recommendations
        let recommendations = null;

        if (triggerType !== "NONE") {
            recommendations =
                await recommendationService.generateRecommendations(
                    product,
                    triggerType
                );
        }

        // 5. Return everything
        res.json({
            message: "Order processed successfully",
            product,
            triggerType,
            recommendations
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to process order",
            error: error.message
        });
    }
});
router.get("/", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch products",
            error: error.message
        });
    }
});

module.exports = router;