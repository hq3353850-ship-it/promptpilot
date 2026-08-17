require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/enhance", async (req, res) => {
    try {
        const { prompt, taskType, tone, audience } = req.body;

        if (!prompt || !prompt.trim()) {
            return res.status(400).json({
                error: "Please enter a prompt."
            });
        }

        const systemPrompt = `
You are PromptForge, an expert AI prompt engineer.

Your job is to transform a simple user prompt into a much better,
detailed, specific and professional prompt.

Improve the user's prompt by adding:
- Clear objective
- Relevant context
- Specific requirements
- Desired output format
- Useful constraints
- Appropriate detail

Task type: ${taskType || "General"}
Tone: ${tone || "Professional"}
Target audience: ${audience || "General audience"}

Return ONLY the enhanced prompt.
Do not explain your changes.
`;

        const completion = await client.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "system",
                    content: systemPrompt
                },
                {
                    role: "user",
                    content: prompt.trim()
                }
            ],
            temperature: 0.7,
            max_tokens: 1000
        });

        const enhancedPrompt =
            completion.choices[0].message.content;

        res.json({
            success: true,
            enhancedPrompt: enhancedPrompt
        });

    } catch (error) {
        console.error("GROQ ERROR:");
        console.error(error);

        res.status(500).json({
            error: error.message || "Something went wrong."
        });
    }
});

app.listen(PORT, () => {
    console.log(`PromptForge running at http://localhost:${PORT}`);
});