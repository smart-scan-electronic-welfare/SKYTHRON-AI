// Vercel serverless function: /api/chat
// Add OPENAI_API_KEY to Vercel Project Settings > Environment Variables.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "SKYTHRON AI is not configured yet. Add OPENAI_API_KEY in Vercel Environment Variables and redeploy." });
  }

  try {
    const body = req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const safeMessages = messages
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      return res.status(400).json({ error: "Please send a message first." });
    }

    const instructions = `You are SKYTHRON AI, the helpful assistant embedded in the SKYTHRON Smart Scan website.
Answer naturally and clearly, like a capable conversational AI. You can answer general questions, but prioritize questions about the SKYTHRON website and project.

Grounded facts about this website:
- It is a single-page RF monitoring dashboard with Dashboard, Spectrum, Signals, Radar & Alerts, History, and Settings sections.
- The demo scanner simulates a 400–500 MHz sweep with example signals and targets. Demo readings are not real measurements.
- Real Scan Mode requires a compatible SDR receiver and a separate RF bridge reachable through the configured WebSocket address. The browser cannot detect radio signals by itself.
- The RF bridge can send JSON WebSocket messages such as status, spectrum (powerDbm array), signals (frequency and power fields), targets (range and bearing), and alert.
- The spectrum and waterfall visualization use 160 bins. Actual band coverage depends on the receiver and antenna.
- The emitter plot is illustrative, not actual radar ranging. Target range and bearing must be supplied by an external sensor or RF bridge. An RTL-SDR alone does not determine a drone's location.
- Signal labels and confidence values are classifications or review hints, not proof that a signal belongs to a drone. Never claim the system confirms or identifies a drone from frequency alone.
- The site currently displays zero receivers online until a compatible receiver/bridge supplies data.
- History is stored in the browser.
- The site does not contain real hardware control unless the RF bridge is connected and correctly implemented.

Be honest about limitations. Do not invent live readings, receiver status, hardware, measured frequencies, or project features. If asked what the current website is doing, explain that you cannot inspect the user's live browser telemetry from this chat unless the user shares it. Distinguish simulated demo data from actual RF measurements. Give step-by-step instructions when the user asks how to use or configure the site. If the answer is uncertain, say so. Keep answers concise but useful.`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.5",
        instructions,
        input: safeMessages,
        max_output_tokens: 700,
        store: false
      })
    });

    const result = await response.json();
    if (!response.ok) {
      console.error("OpenAI API error:", response.status, result);
      return res.status(502).json({ error: "The AI provider returned an error. Check your API key, model access, and API billing." });
    }

    let reply = typeof result.output_text === "string" ? result.output_text : "";
    if (!reply && Array.isArray(result.output)) {
      reply = result.output
        .filter(item => item.type === "message" && Array.isArray(item.content))
        .flatMap(item => item.content)
        .filter(part => part.type === "output_text")
        .map(part => part.text || "")
        .join("\n");
    }
    if (!reply) reply = "I couldn't produce a text answer. Please try asking in another way.";
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("SKYTHRON AI route error:", error);
    return res.status(500).json({ error: "A server error occurred. Please try again." });
  }
};
