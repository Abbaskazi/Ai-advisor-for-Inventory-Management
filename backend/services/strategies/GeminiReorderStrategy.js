const ReorderStrategy = require("./ReorderStrategy");
const LLMGateway = require("../LLMGateway");

class GeminiReorderStrategy extends ReorderStrategy {

    constructor() {
        super();
        this.llm = new LLMGateway();
    }

    async generateRecommendation(product, triggerType) {

        const prompt = `
You are an AI inventory replenishment advisor.

Analyze this product.

Product:
- Name: ${product.name}
- Category: ${product.category}
- Current price: ${product.currentPrice}
- Current stock: ${product.stockLevel}
- Reorder threshold: ${product.reorderThreshold}
- Demand velocity: ${product.demandVelocity} units/day
- Trigger: ${triggerType}

Recommend how many units should be reordered.

Consider:
- Current inventory
- Demand velocity
- Low stock risk
- Demand spike
- Avoid excessive overstock

Return ONLY valid JSON.
Do not use markdown or code fences.

Return exactly:
{
  "recommendedQuantity": number,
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
            typeof result.recommendedQuantity !== "number" ||
            typeof result.confidence !== "number" ||
            typeof result.reasoning !== "string"
        ) {
            throw new Error("Invalid Gemini reorder response");
        }

        return  {
            recommendedQuantity: result.recommendedQuantity,
            confidence: result.confidence,
            reasoning: result.reasoning,
            source: "AI"
        };
    }
}

module.exports = GeminiReorderStrategy;