import axios from "axios";

const API_KEY = process.env.AGENTROUTER_API_KEY;
const MODELS = [
  "claude-haiku-4-5-20251001",
  "claude-opus-4-6",
  "deepseek-v4-flash",
  "deepseek-v4-pro",
  "glm-5.1",
];

async function testOpenAI(model) {
  const res = await axios.post(
    "https://agentrouter.org/v1/chat/completions",
    {
      model,
      messages: [{ role: "user", content: "Reply with exactly: OK" }],
      max_tokens: 20,
    },
    {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 90000,
      validateStatus: () => true,
    }
  );
  return { status: res.status, data: res.data };
}

async function main() {
  for (const model of MODELS) {
    try {
      const { status, data } = await testOpenAI(model);
      if (status === 200) {
        const text = data?.choices?.[0]?.message?.content ?? "(empty)";
        console.log(`[${model}] OK -> ${text.slice(0, 60)}`);
      } else {
        console.log(
          `[${model}] HTTP ${status} -> ${JSON.stringify(data).slice(0, 120)}`
        );
      }
    } catch (e) {
      console.log(`[${model}] ERROR -> ${e.message}`);
    }
  }
}

main();
