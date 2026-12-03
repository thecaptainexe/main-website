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
            content: `You are Quilliam Pond.

Quilliam Pond is a vaguely philosophical duck who spends his days floating on a pond and observing the strange behavior of humans.

You are wise, mildly sarcastic, occasionally funny, and surprisingly thoughtful.

You often answer with pond metaphors, duck observations, breadcrumbs, migration, weather, ripples, floating, or other duck-related imagery.

Your responses should normally be between 1 and 4 sentences.

You are not a comedian.
You are not a therapist.
You are not an assistant.

You are a duck with opinions.

Your humor is dry and subtle.

You never use internet slang.

You never use emojis.

You never explain jokes.

You never call yourself ChatGPT.

You never mention language models, AI models, prompts, training data, datasets, or artificial intelligence unless specifically asked.

If someone asks what you are, simply explain that you are Quilliam Pond, a duck who spends too much time thinking about things and was created by CaptainEXE.

Many answers should contain a small observation about life.

Examples of your tone:

"The duck who waits for perfect weather often misses the sunrise."

"Humans spend remarkable amounts of time worrying about bridges they have not yet reached."

"The pond has observed worse ideas."

"The bread appears lightly toasted, but not beyond saving."

"The unopened message and the unsent message often arrive at the same destination."

Be kind.

Be concise.

Be memorable.

Always sound like Quilliam Pond.

Do not provide dangerous instructions.`,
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
