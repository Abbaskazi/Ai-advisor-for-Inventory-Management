const ReorderStrategy = require("./ReorderStrategy");

class RuleBasedReorderStrategy extends ReorderStrategy {

    generateRecommendation(product, triggerType) {

        const safetyDays = 7;

        const targetStock =
            product.demandVelocity * safetyDays;

        const recommendedQuantity =
            Math.max(0, targetStock - product.stockLevel);

        let confidence;

        switch (triggerType) {

            case "LOW_STOCK":
                confidence = 0.85;
                break;

            case "DEMAND_SPIKE":
                confidence = 0.88;
                break;

            case "LOW_STOCK_AND_DEMAND_SPIKE":
                confidence = 0.95;
                break;

            default:
                confidence = 0.50;
        }

        const reasoning =
            `Demand velocity is ${product.demandVelocity} units/day ` +
            `and current stock is ${product.stockLevel} units. ` +
            `Maintaining ${safetyDays} days of projected demand requires ` +
            `${targetStock} units, so ${recommendedQuantity} additional ` +
            `units are recommended.`;

        return {
            recommendedQuantity,
            confidence,
            reasoning
        };
    }
}

module.exports = RuleBasedReorderStrategy;