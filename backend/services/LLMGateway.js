require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

class LLMGateway {

    constructor() {

        const apiKey = process.env.LLM_API_KEY;

        if (!apiKey) {
            throw new Error("LLM_API_KEY is missing");
        }

        this.ai = new GoogleGenAI({
            apiKey: apiKey
        });

        this.model =
            process.env.LLM_MODEL || "gemini-3.6-flash";
    }

    async callLLM(prompt) {

        const response =
            await this.ai.models.generateContent({
                model: this.model,
                contents: prompt
            });

        return response.text;
    }
}

module.exports = LLMGateway;