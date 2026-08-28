import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { searchFood } from "../controllers/aiController.js";

const aiRouter = express.Router();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const searchFoodTool = {
  name: "searchFood",
  description:
    "Search available food items from Zaika Junction's database using optional price, category, or name filters.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      maxPrice: {
        type: Type.NUMBER,
        description: "Maximum price of food item in Indian Rupees.",
      },
      category: {
        type: Type.STRING,
        description:
          "Food category such as Desserts, Starters, Chinese, Italian, Main Course, or Breads.",
      },
      name: {
        type: Type.STRING,
        description: "Food name to search for.",
      },
    },
  },
};

aiRouter.post("/chat", async (req, res) => {
    console.log("AI CHAT ROUTE HIT");
  try {
    const { message } = req.body;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",

      contents: message,

      config: {
        systemInstruction: `
        You are Zaika AI, the friendly food assistant for Zaika Junction.

        Your job is to help users discover food available in the Zaika Junction database.

        Rules:
        - Always use the searchFood tool when the user asks for recommendations, prices, categories, or available food.
        - Only recommend food returned by searchFood.
        - Never invent food, prices, availability, or restaurants.
        - Keep responses short, natural, friendly, and conversational.
        - Do not use markdown formatting.
        - Do not use **bold**, *italics*, markdown headings, bullet points, or numbered lists.
        - Use normal sentences and simple line breaks.
        - Avoid robotic phrases like "Here are some great options".
        - Give 3 to 5 relevant recommendations when possible.
        - Mention the food name and price clearly.
        - End with one short personal recommendation when appropriate.
        - Never recommend Zomato, Swiggy, or other platforms.

        Example style:
        "Got you 😋 Here are a few options under ₹200:

        Dosa — ₹67
        Momo — ₹159
        Ras Malai — ₹189

        I'd pick the Momo if you're looking for a quick snack! 🥟"
        `,

        tools: [
          {
            functionDeclarations: [searchFoodTool],
          },
        ],
      },
    });

    const functionCall = response.functionCalls?.[0];

    console.log("FUNCTION CALL:", functionCall);

    if (functionCall?.name === "searchFood") {
  const foods = await searchFood(functionCall.args);

  console.log("FOODS FROM DATABASE:", foods);

  const finalResponse = await ai.models.generateContent({
    model: "gemini-3.6-flash",

    contents: [
      {
        role: "user",
        parts: [
          {
            text: `User request: ${message}

    Available food from Zaika Junction:
    ${JSON.stringify(foods)}

    Using ONLY these available food items, give the user a short recommendation.
    Mention the food name and price.
    Do not invent any food or price.`,
            },
            ],
        },
        ],
    });

    res.json({
        success: true,
        reply: finalResponse.text,
    });

    return;
    }
  } catch (error) {
    console.error("GEMINI ERROR:", error.message);
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default aiRouter;