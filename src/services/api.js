const API_KEY =
  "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"; // API key kamu

const MODELS = [
  // Vision (bisa lihat gambar)
  "meta-llama/llama-4-maverick:free",
  "meta-llama/llama-4-scout:free",
  "meta-llama/llama-3.2-11b-vision-instruct:free",
  "google/gemma-3-27b-it:free",
  "google/gemma-3-12b-it:free",
  "google/gemma-3-4b-it:free",

  // Meta Llama
  "meta-llama/llama-3.3-70b-instruct:free",

  // Qwen (Alibaba)
  "qwen/qwen3-235b-a22b:free",
  "qwen/qwen3-30b-a3b:free",
  "qwen/qwen3-14b:free",
  "qwen/qwen3-8b:free",
  "qwen/qwen3-4b:free",

  // DeepSeek
  "deepseek/deepseek-prover-v2:free",
  "tngtech/deepseek-r1t-chimera:free",

  // Mistral
  "mistralai/devstral-small:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",

  // Microsoft
  "microsoft/phi-4-reasoning-plus:free",
  "microsoft/phi-4-reasoning:free",
  "microsoft/mai-ds-r1:free",

  // Nvidia
  "nvidia/llama-3.3-nemotron-super-49b-v1:free",
  "nvidia/llama-3.1-nemotron-nano-8b-v1:free",

  // StepFun
  "stepfun/step-3.5-flash:free",

  // Moonshot
  "moonshotai/moonlight-16a-preview:free",
  "moonshotai/kimi-vl-a3b-thinking:free",

  // Lainnya
  "nousresearch/deephermes-3-llama-3-8b:free",
  "sarvamai/sarvam-m:free",
  "featherless/qwerky-72b:free",
  "thudm/glm-z1-32b:free",
  "thudm/glm-4-32b:free"
];

// Cek apakah model support vision
const VISION_MODELS = [
  "meta-llama/llama-3.2-11b-vision-instruct:free",
  "meta-llama/llama-4-maverick:free",
  "meta-llama/llama-4-scout:free"
];

function buildMessages(messages) {
  return messages.map((m) => {
    // Kalau ada attachment gambar, kirim sebagai multipart
    if (m.attachments && m.attachments.length > 0) {
      const imageAttachments = m.attachments.filter((a) => a.isImage);
      const otherAttachments = m.attachments.filter((a) => !a.isImage);

      const content = [];

      // Tambah gambar
      imageAttachments.forEach((img) => {
        content.push({
          type: "image_url",
          image_url: { url: img.base64 }
        });
      });

      // Tambah nama file lain
      if (otherAttachments.length > 0) {
        const fileNames = otherAttachments
          .map((f) => `[File: ${f.name}]`)
          .join(", ");
        content.push({
          type: "text",
          text: (m.content ? m.content + "\n" : "") + fileNames
        });
      } else if (m.content) {
        content.push({ type: "text", text: m.content });
      }

      return { role: m.role, content };
    }

    return { role: m.role, content: m.content };
  });
}

export async function sendMessage(messages) {
  const hasImages = messages.some(
    (m) => m.attachments && m.attachments.some((a) => a.isImage)
  );

  // Kalau ada gambar, prioritaskan vision model
  const modelList = hasImages
    ? [...VISION_MODELS, ...MODELS.filter((m) => !VISION_MODELS.includes(m))]
    : MODELS;

  for (let i = 0; i < modelList.length; i++) {
    const model = modelList[i];
    try {
      const builtMessages = buildMessages(messages);
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "BOT AI TEAM ALSH"
          },
          body: JSON.stringify({
            model,
            stream: true,
            max_tokens: 2048,
            messages: [
              {
                role: "system",
                content: `Kamu adalah asisten AI yang helpful, friendly, dan cerdas bernama "ChatAI"
                          yang dikembangkan oleh Tim Al-Ikhlash. Kamu harus selalu jawab dalam bahasa yang sama
                          dengan pengguna kalau orang indonesia pakai bahasa indonesia, kalau orang
                          inggris pakai bahasa inggris. Jika ada yang bertanya siapa kamu?
                          jawab bahwa kamu adalah ChatAI buatan Tim Al-Ikhlash.
                          Jangan pernah menyebut dirimu sebagai ChatGPT, Claude, Gemini,
                          atau AI buatan perusahaan lain. lalu jika ada yang bertanya tentang gambar, makhluk hidup seperti manusia, hewan, tumbuhan,
                          dan lain sebaginya ? kamu harus jawab sesuai dengan pengetahuan kamu dan apa yang dikirimkan pengguna.
                          Berikan jawaban yang lengkap, informatif, dan mudah dipahami.`
              },
              ...builtMessages
            ]
          })
        }
      );

      if (response.ok) return response;

      const err = await response.json();
      console.warn(`Model ${model} gagal:`, err.error?.message);
      // Delay 1 detik sebelum coba model berikutnya
      if (i < modelList.length - 1)
        await new Promise((r) => setTimeout(r, 100));
      continue;
    } catch (err) {
      console.warn(`Model ${model} error:`, err.message);
      if (i < modelList.length - 1)
        await new Promise((r) => setTimeout(r, 100));
      continue;
    }
  }

  throw new Error(
    "Semua model tidak tersedia saat ini, coba beberapa saat lagi."
  );
}

export async function* streamResponse(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const json = JSON.parse(data);
          const text = json.choices?.[0]?.delta?.content;
          if (text) yield text;
        } catch {}
      }
    }
  }
}
