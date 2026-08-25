const PricingSuggestion = require("../models/PricingSuggestion");
const ReorderSuggestion = require("../models/ReorderSuggestion");

const RuleBasedPricingStrategy =
    require("./strategies/RuleBasedPricingStrategy");

const RuleBasedReorderStrategy =
    require("./strategies/RuleBasedReorderStrategy");

const GeminiPricingStrategy =
    require("./strategies/GeminiPricingStrategy");

const GeminiReorderStrategy =
    require("./strategies/GeminiReorderStrategy");

class RecommendationService {

    constructor() {
        this.rulePricing =
            new RuleBasedPricingStrategy();

        this.ruleReorder =
            new RuleBasedReorderStrategy();

        this.geminiPricing =
            new GeminiPricingStrategy();

        this.geminiReorder =
            new GeminiReorderStrategy();
    }

    async generateRecommendations(product, triggerType) {

        let pricingRecommendation;
        let reorderRecommendation;

        // -----------------------------
        // Try Gemini
        // -----------------------------

        try {

            pricingRecommendation =
                await this.geminiPricing.generateRecommendation(
                    product,
                    triggerType
                );

            reorderRecommendation =
                await this.geminiReorder.generateRecommendation(
                    product,
                    triggerType
                );

            console.log("Gemini recommendations generated successfully");

        } catch (error) {

            console.log(
                "Gemini failed. Falling back to rule-based strategies:",
                error.message
            );

            pricingRecommendation =
                this.rulePricing.generateRecommendation(
                    product,
                    triggerType
                );

            reorderRecommendation =
                this.ruleReorder.generateRecommendation(
                    product,
                    triggerType
                );

            pricingRecommendation.source = "RULE";
            reorderRecommendation.source = "RULE";
        }

        // -----------------------------
        // Save suggestions
        // -----------------------------

        const source =
            pricingRecommendation.source || "AI";

        const pricingSuggestion =
            await PricingSuggestion.create({
                productId: product.productId,
                triggerType,
                currentPrice: product.currentPrice,
                recommendedPrice:
                    pricingRecommendation.recommendedPrice,
                confidence:
                    pricingRecommendation.confidence,
                reasoning:
                    pricingRecommendation.reasoning,
                source,
                status: "PENDING"
            });

        const reorderSuggestion =
            await ReorderSuggestion.create({
                productId: product.productId,
                triggerType,
                recommendedQuantity:
                    reorderRecommendation.recommendedQuantity,
                confidence:
                    reorderRecommendation.confidence,
                reasoning:
                    reorderRecommendation.reasoning,
                source,
                status: "PENDING"
            });

        return {
            pricingSuggestion,
            reorderSuggestion
        };
    }
}

module.exports = RecommendationService;