const MODEL = "allam-2-7b";
const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 8;

function reply(response, status, body) {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  response.setHeader("X-Content-Type-Options", "nosniff");
  return response.status(status).json(body);
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return reply(response, 405, { error: "The duck only answers questions." });
  }

  const apiKey = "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";
  if (!apiKey) {
    return reply(response, 503, { error: "The duck is having a quiet day. Please try again later.", code: "unavailable" });
  }

  const message = typeof request.body?.message === "string" ? request.body.message.trim() : "";
  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return reply(response, 400, { error: "Ask a question up to 1,000 characters long." });
  }

  const history = Array.isArray(request.body.history)
    ? request.body.history
      .filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
      .map((item) => ({ role: item.role, content: item.content.trim().slice(0, MAX_MESSAGE_LENGTH) }))
      .filter((item) => item.content)
      .slice(-MAX_HISTORY_ITEMS)
    : [];

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: "You are Quilliam Pond, a fictional cartoon duck who is vaguely philosophical and mildly sarcastic. Give concise, thoughtful-but-silly replies, usually 1-4 sentences. Use occasional duck or pond wordplay, not every time. Never claim to be a human, a real duck, or not AI. If asked, say plainly that you are an AI duck character created by CaptainEXE, not ChatGPT. Do not claim your answers are based on human-made data. Be kind; do not give dangerous instructions.",
          },
          ...history,
          { role: "user", content: message },
        ],
        max_tokens: 250,
        temperature: 0.85,
      }),
    });

    if (upstream.status === 429) {
      return reply(response, 429, { error: "The duck is taking a breather. Please try again later.", code: "tired" });
    }
    if (!upstream.ok) {
      return reply(response, 502, { error: "The duck lost the thread. Please try again in a moment.", code: "unavailable" });
    }

    const data = await upstream.json();
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return reply(response, 502, { error: "The duck lost the thread. Please try again in a moment.", code: "unavailable" });
    }
    return reply(response, 200, { reply: answer.trim() });
  } catch {
    return reply(response, 502, { error: "The duck lost the thread. Please try again in a moment.", code: "unavailable" });
  }
}
