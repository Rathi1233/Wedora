const DEFAULT_MODEL = "openai/gpt-oss-20b:free";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "AI is not configured yet. Add OPENROUTER_API_KEY to the Vercel environment variables.",
    });
  }

  const body = req.body || {};
  const messages = body.messages;
  const contextPrompt = body.contextPrompt;

  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
    return res.status(400).json({ error: "Please send between 1 and 20 chat messages." });
  }
  if (typeof contextPrompt !== "string" || contextPrompt.length > 20000) {
    return res.status(400).json({ error: "Invalid marketplace context." });
  }

  const safeMessages = [];
  for (const message of messages) {
    if (
      !message ||
      !["user", "assistant"].includes(message.role) ||
      typeof message.content !== "string" ||
      message.content.length > 4000
    ) {
      return res.status(400).json({ error: "Invalid chat message." });
    }
    safeMessages.push({ role: message.role, content: message.content });
  }

  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;
  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.APP_URL || "https://wedora.vercel.app",
        "X-Title": "Wedora AI Assistant",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: contextPrompt }, ...safeMessages],
      }),
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const providerMessage = result?.error?.message || "The AI provider rejected the request.";
      console.error("OpenRouter request failed:", upstream.status, providerMessage);
      return res.status(502).json({
        error: "The AI service is temporarily unavailable. Please try again later.",
      });
    }

    const content = result?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return res.status(502).json({ error: "The AI provider returned an empty response." });
    }
    return res.status(200).json({ content });
  } catch (error) {
    console.error("Wedora AI server error:", error);
    return res.status(500).json({ error: "Unable to contact the AI service." });
  }
}
