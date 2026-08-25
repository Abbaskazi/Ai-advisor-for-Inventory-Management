require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.LLM_API_KEY
});

async function testGemini() {
    try {
        const response = await ai.models.generateContent({
            model: process.env.LLM_MODEL || "gemini-2.5-flash",
            contents: "In one sentence, explain why low inventory can require a price adjustment."
        });

        console.log("Gemini response:");
        console.log(response.text);
    } catch (error) {
        console.error("Gemini test failed:");
        console.error(error.message);
    }
}

testGemini();