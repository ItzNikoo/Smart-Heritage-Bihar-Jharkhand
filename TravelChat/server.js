import express from "express";
import 'dotenv/config'; // Import dotenv to load .env variables
import { PROMPTS } from "./config/prompts.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from 'cors'; // Import cors

const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies and allow cross-origin requests
app.use(express.json());
app.use(cors()); // Crucial for allowing your frontend to call this server

// --- 1. SECURELY Initialize Google Gen AI client ---
// The API key is safely loaded from the .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- 2. Use a universally available and stable model identifier ---
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); // Stable model

// Chat endpoint
app.post("/chat", async (req, res) => {
    const { promptKey, customMessage } = req.body;
    
    // 1. Determine the appropriate specialization prompt
    let basePrompt = "";

    if (typeof PROMPTS === 'object' && PROMPTS !== null) {
        basePrompt = PROMPTS[promptKey];
    }

    if (!basePrompt || basePrompt.trim() === "") {
        console.warn(`WARNING: Prompt key '${promptKey}' not found. Using generic default.`);
        basePrompt = "Act as a friendly and knowledgeable travel assistant. Keep your response concise.";
    }

    // Logging the prompt being used for confirmation
    console.log(`[PROMPT CHECK] Received Key: ${promptKey}`);
    console.log(`[PROMPT CHECK] Using Base Prompt (First 150 chars): ${basePrompt.substring(0, 150)}...`);


    if (!customMessage || !customMessage.trim()) {
        return res.status(400).json({ error: "Custom message is required for the query." });
    }

    try {
        // --- 3. API Call Configuration (THE CRUCIAL FIX) ---
        // The specialization rule (basePrompt) is passed as systemInstruction
        // The user query (customMessage) is passed separately as the content
        
        const payload = {
            contents: [{ 
                parts: [{ text: customMessage }] 
            }],
            tools: [{ 
                "google_search": {} // Include Google Search for up-to-date travel info
            }],
            systemInstruction: {
                parts: [{ text: basePrompt }]
            },
        };

        const result = await model.generateContent(payload);
        
        if (!result.response) {
            throw new Error("Gemini API returned an unexpected or empty response object.");
        }

        const response = result.response;
        // Call response.text() as a function to get the actual text string
        let text = response.text(); 
        
        // DEBUG: Log the status of the generated text
        console.log("AI Response Text Length:", text ? text.length : 0);
        
        if (!text || text.trim() === "") {
            const blockReason = response.candidates?.[0]?.safetyRatings?.[0]?.blockReason;
            const detail = blockReason ? `Response blocked due to: ${blockReason}` : "Model response text was null or empty.";

            return res.status(500).json({ 
                error: "AI response was filtered or empty.", 
                detail: detail
            });
        }

        // We DO NOT strip Markdown here. The frontend (explore.js) handles the formatting.
        res.json({ reply: text });

    } catch (error) {
        console.error("Error generating AI response:", error); 
        res.status(500).json({ 
            error: "Failed to generate AI response", 
            detail: error.message 
        });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
