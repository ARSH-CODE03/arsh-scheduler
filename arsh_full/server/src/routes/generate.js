const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");

// POST /api/generate — real AI caption + image
router.post("/", protect, async (req, res) => {
    const { prompt, tone } = req.body;

    if (!prompt) return res.status(400).json({ success: false, message: "Prompt is required" });

    try {
        //cpation with groq//
        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: `You are a social media expert. Write engaging social media posts. Tone: ${tone || "Professional"}. Keep it concise, use emojis where appropriate, and add relevant hashtags at the end.`,
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                max_tokens: 500,
            }),
        });

        const groqData = await groqRes.json();
        const content = groqData.choices?.[0]?.message?.content || "Failed to generate content.";

        // ── 2. Generate Image with Pollinations (free, no API key needed) ──
        let mediaUrl = null;
        try {
            const encodedPrompt = encodeURIComponent(
                `Social media post: ${prompt}, professional, high quality, vibrant, modern design`
            );
            mediaUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&nologo=true&seed=${Date.now()}`;
        } catch (imgErr) {
            console.log("Image generation failed:", imgErr.message);
        }

        res.json({ success: true, content, mediaUrl });

    } catch (err) {
        console.error("Generation error:", err);
        res.status(500).json({ success: false, message: "AI generation failed" });
    }
});

module.exports = router;