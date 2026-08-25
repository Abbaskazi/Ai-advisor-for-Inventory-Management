const PricingStrategy = require("./PricingStrategy");
const LLMGateway = require("../LLMGateway");

class GeminiPricingStrategy extends PricingStrategy {

    constructor() {
        super();
        this.llm = new LLMGateway();
    }

    async generateRecommendation(product, triggerType) {

        const prompt = `
You are an AI commerce pricing advisor.

Analyze this product and inventory situation.

Product:
- Name: ${product.name}
- Category: ${product.category}
- Current price: ${product.currentPrice}
- Current stock: ${product.stockLevel}
- Reorder threshold: ${product.reorderThreshold}
- Demand velocity: ${product.demandVelocity} units/day
- Trigger: ${triggerType}

Recommend a new price.

Rules:
- Do not recommend a negative price.
- Keep the price reasonable relative to the current price.
- Consider both inventory scarcity and demand.
- Return ONLY valid JSON.
- Do not use markdown or code fences.

Return exactly:
{
  "recommendedPrice": number,
  "confidence": number,
  "reasoning": "short explanation"
}
`;

        const response = await this.llm.callLLM(prompt);

        const cleaned = response
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const result = JSON.parse(cleaned);

        if (
            typeof result.recommendedPrice !== "number" ||
            typeof result.confidence !== "number" ||
            typeof result.reasoning !== "string"
        ) {
            throw new Error("Invalid Gemini pricing response");
        }

        return {
            recommendedPrice: result.recommendedPrice,
            confidence: result.confidence,
            reasoning: result.reasoning,
            source: "AI"
        };
    }
}

module.exports = GeminiPricingStrategy;