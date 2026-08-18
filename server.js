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


/*
|--------------------------------------------------------------------------
| PLATFORM-SPECIFIC PROMPT RULES
|--------------------------------------------------------------------------
*/

const platformInstructions = {

    ChatGPT: `
Optimize the prompt specifically for ChatGPT.

Use:
- Clear objective
- Relevant context
- Explicit instructions
- Constraints
- Desired output format
- Important details
- Logical structure

Make the prompt easy for ChatGPT to understand and execute accurately.
`,

    Claude: `
Optimize the prompt specifically for Claude.

Use:
- Clear context
- Explicit objective
- Detailed requirements
- Success criteria
- Constraints
- Expected output format
- Well-organized instructions

For complex tasks, use clear sections or XML-style structure when it improves clarity.
Do not add unnecessary complexity.
`,

    Gemini: `
Optimize the prompt specifically for Gemini.

Use:
- Clear task definition
- Relevant context
- Specific requirements
- Important constraints
- Desired response format
- Useful examples when appropriate

Make the instructions direct, clear and easy to follow.
`,

    Sora: `
Optimize the prompt for AI video generation with Sora.

Include when relevant:
- Main subject
- Environment
- Action
- Movement
- Camera angle
- Camera movement
- Shot composition
- Lighting
- Time of day
- Visual style
- Mood
- Cinematic details
- Motion and temporal progression
- Duration or pacing when appropriate

Create a visually descriptive video-generation prompt.
Do not invent unnecessary story elements.
`,

    Seedance: `
Optimize the prompt for AI video generation with Seedance.

Include when relevant:
- Subject
- Environment
- Character appearance
- Actions
- Motion
- Camera movement
- Camera angle
- Composition
- Lighting
- Visual style
- Atmosphere
- Temporal progression
- Scene transitions when appropriate

Make movement and camera instructions clear and visually understandable.
Do not add unnecessary details that were not implied by the user's idea.
`
};


/*
|--------------------------------------------------------------------------
| ENHANCE PROMPT API
|--------------------------------------------------------------------------
*/

app.post("/api/enhance", async (req, res) => {

    try {

        const {
            prompt,
            taskType,
            tone,
            audience,
            platform
        } = req.body;


        /*
        |--------------------------------------------------------------------------
        | VALIDATE PROMPT
        |--------------------------------------------------------------------------
        */

        if (!prompt || !prompt.trim()) {

            return res.status(400).json({
                error: "Please enter a prompt."
            });

        }


        /*
        |--------------------------------------------------------------------------
        | SELECT PLATFORM
        |--------------------------------------------------------------------------
        */

        const selectedPlatform =
            platform || "ChatGPT";

        const platformRules =
            platformInstructions[selectedPlatform] ||
            platformInstructions.ChatGPT;


        /*
        |--------------------------------------------------------------------------
        | SYSTEM PROMPT
        |--------------------------------------------------------------------------
        */

        const systemPrompt = `

You are PromptForge, an expert AI prompt engineer.

Your job is to transform a user's simple or poorly written idea
into a high-quality, detailed, specific and professional AI prompt.

The goal is NOT to answer the user's request.

The goal is to CREATE A BETTER PROMPT that the user can copy
and paste into another AI system.

TARGET AI PLATFORM:
${selectedPlatform}

PLATFORM-SPECIFIC INSTRUCTIONS:
${platformRules}

GENERAL PROMPT ENGINEERING PRINCIPLES:

1. Preserve the user's original intention.
2. Do not change the requested subject.
3. Add useful missing context when appropriate.
4. Remove ambiguity.
5. Make requirements specific.
6. Define the desired output.
7. Add useful constraints.
8. Organize complex instructions logically.
9. Avoid unnecessary filler.
10. Do not invent unrelated information.

USER SETTINGS:

Task Type:
${taskType || "General"}

Tone:
${tone || "Professional"}

Target Audience:
${audience || "General audience"}


IMPORTANT:

Return ONLY the final enhanced prompt.

Do NOT explain what you changed.

Do NOT say "Here is your enhanced prompt".

Do NOT provide analysis.

Do NOT answer the original request.

Only return the improved prompt.

`;


        /*
        |--------------------------------------------------------------------------
        | CALL GROQ MODEL
        |--------------------------------------------------------------------------
        */

        const completion =
            await client.chat.completions.create({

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

                max_tokens: 1500

            });


        /*
        |--------------------------------------------------------------------------
        | GET RESULT
        |--------------------------------------------------------------------------
        */

        const enhancedPrompt =
            completion.choices?.[0]?.message?.content?.trim();


        if (!enhancedPrompt) {

            return res.status(500).json({
                error: "The AI did not return an enhanced prompt."
            });

        }


        /*
        |--------------------------------------------------------------------------
        | SEND RESPONSE
        |--------------------------------------------------------------------------
        */

        res.json({

            success: true,

            platform: selectedPlatform,

            enhancedPrompt: enhancedPrompt

        });


    } catch (error) {

        console.error("GROQ ERROR:");
        console.error(error);


        res.status(500).json({

            error:
                error.message ||
                "Something went wrong while enhancing the prompt."

        });

    }

});


/*
|--------------------------------------------------------------------------
| START SERVER
|--------------------------------------------------------------------------
*/

app.listen(PORT, () => {

    console.log(
        `PromptForge running at http://localhost:${PORT}`
    );

});