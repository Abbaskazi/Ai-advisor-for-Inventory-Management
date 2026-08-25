const PricingStrategy = require("./PricingStrategy");

class RuleBasedPricingStrategy extends PricingStrategy {

    generateRecommendation(product, triggerType) {

        let priceAdjustment;
        let confidence;

        switch (triggerType) {

            case "LOW_STOCK":
                priceAdjustment = 0.05;
                confidence = 0.85;
                break;

            case "DEMAND_SPIKE":
                priceAdjustment = 0.10;
                confidence = 0.88;
                break;

            case "LOW_STOCK_AND_DEMAND_SPIKE":
                priceAdjustment = 0.15;
                confidence = 0.95;
                break;

            default:
                priceAdjustment = 0;
                confidence = 0.50;
        }

        const recommendedPrice =
            Number(
                (product.currentPrice * (1 + priceAdjustment)).toFixed(2)
            );

        const safetyDays = 7;

        const targetStock =
            product.demandVelocity * safetyDays;

        const reorderQuantity =
            Math.max(0, targetStock - product.stockLevel);

        const reasoning =
            `Stock is ${product.stockLevel} units with a reorder threshold of ` +
            `${product.reorderThreshold}, while demand velocity is ` +
            `${product.demandVelocity} units/day. The ${triggerType} signal ` +
            `supports a ${(priceAdjustment * 100).toFixed(0)}% price adjustment ` +
            `and replenishment toward ${safetyDays} days of projected demand.`;

        return {
            recommendedPrice,
            confidence,
            reasoning,
            source: "RULE"
        };
    }
}

module.exports = RuleBasedPricingStrategy;