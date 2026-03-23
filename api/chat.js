export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { message, history } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

    try {
        // Construct messages for the LLM
        // We filter history to keep it clean and relevant
        const messages = [
            { role: "system", content: "You are Omkar AI, a premium futuristic voice assistant. Keep responses concise, helpful, and conversational for voice output." },
            ...history.slice(-10), // Send last 10 messages for context
            { role: "user", content: message }
        ];

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "HTTP-Referer": `https://omkar-ai.vercel.app`, 
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "google/gemini-2.0-flash-001",
                messages: messages,
            })
        });

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            const aiResponse = data.choices[0].message.content;
            return res.status(200).json({ response: aiResponse });
        } else {
            console.error("OpenRouter Error:", data);
            throw new Error(data.error?.message || "Failed to get AI response");
        }

    } catch (error) {
        console.error("Server Error:", error);
        return res.status(500).json({ error: error.message });
    }
}
