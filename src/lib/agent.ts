import axios from "axios";
import { AgentResult, ProcessingStage } from "./types";
import { SYSTEM_PROMPT, EXTRACT_PROMPT } from "./prompts";

export type StageCallback = (stage: ProcessingStage) => void;

const GEMINI_MODEL = "gemini-2.5-flash-lite";

function updateStage(
  cb: StageCallback,
  id: string,
  label: string,
  status: ProcessingStage["status"],
  detail?: string
) {
  cb({ id, label, status, detail });
}

async function callLLM(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com/apikey"
    );
  }

  const model = process.env.GEMINI_MODEL ?? GEMINI_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await axios.post(
    url,
    {
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4000,
      },
    },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 120000,
    }
  );

  const text: string =
    response.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}

export async function runMeetingAgent(
  transcript: string,
  context: string | undefined,
  onStage: StageCallback
): Promise<AgentResult> {
  // Stage 1: validate input
  updateStage(onStage, "validate", "Validating transcript", "running");

  const trimmed = transcript.trim();
  if (trimmed.length < 50) {
    updateStage(
      onStage,
      "validate",
      "Validating transcript",
      "error",
      "Transcript too short — needs at least a few lines of dialogue."
    );
    throw new Error(
      "Transcript is too short. Please provide a real meeting transcript."
    );
  }

  if (trimmed.length > 30000) {
    updateStage(
      onStage,
      "validate",
      "Validating transcript",
      "error",
      "Transcript exceeds 30,000 characters. Please trim or split the transcript."
    );
    throw new Error("Transcript is too long. Maximum 30,000 characters.");
  }

  updateStage(
    onStage,
    "validate",
    "Validating transcript",
    "done",
    `${trimmed.split("\n").filter((l) => l.trim()).length} lines detected`
  );

  // Stage 2: extract structure via LLM
  updateStage(
    onStage,
    "extract",
    "Extracting decisions, actions & questions",
    "running"
  );

  const prompt = EXTRACT_PROMPT(trimmed, context);

  let rawResponse: string;
  try {
    rawResponse = await callLLM(prompt);
  } catch (err: unknown) {
    let msg = err instanceof Error ? err.message : String(err);
    if (axios.isAxiosError(err)) {
      const data = err.response?.data as
        | { error?: { message?: string; code?: number } }
        | undefined;
      msg = data?.error?.message ?? err.message;
      if (err.response?.status === 429 || data?.error?.code === 429) {
        msg +=
          " — Free tier quota exceeded. Wait a few minutes or try again tomorrow.";
      } else if (err.response?.status === 400) {
        msg += " — Check GEMINI_MODEL in .env.local (use gemini-2.5-flash-lite).";
      }
    }
    updateStage(
      onStage,
      "extract",
      "Extracting decisions, actions & questions",
      "error",
      msg
    );
    throw new Error(`API error: ${msg}`);
  }

  updateStage(
    onStage,
    "extract",
    "Extracting decisions, actions & questions",
    "done"
  );

  // Stage 3: parse JSON
  updateStage(onStage, "parse", "Parsing agent output", "running");

  let parsed: AgentResult;
  try {
    const cleaned = rawResponse
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    parsed = JSON.parse(cleaned) as AgentResult;
  } catch {
    updateStage(
      onStage,
      "parse",
      "Parsing agent output",
      "error",
      "Failed to parse JSON from model response."
    );
    throw new Error(
      "Agent returned malformed output. Please try again or simplify the transcript."
    );
  }

  updateStage(onStage, "parse", "Parsing agent output", "done");

  // Stage 4: escalation audit (deterministic layer on top of LLM output)
  updateStage(onStage, "escalate", "Running escalation audit", "running");

  const escalationFlags = parsed.escalationFlags ?? [];

  for (const item of parsed.actionItems ?? []) {
    if (!item.owner && !item.escalate) {
      item.escalate = true;
      item.escalationReason = "no_owner";
      escalationFlags.push({
        id: `auto-e-${item.id}`,
        type: "no_owner",
        description: `Action item "${item.text.slice(0, 60)}..." has no assigned owner.`,
        relatedItemId: item.id,
        relatedItemType: "action",
        severity: "medium",
      });
    }
  }

  for (const q of parsed.unresolvedQuestions ?? []) {
    if (q.urgency === "high" && !q.needsEscalation) {
      q.needsEscalation = true;
      escalationFlags.push({
        id: `auto-e-${q.id}`,
        type: "urgent_unresolved",
        description: `High-urgency question still unresolved: "${q.question.slice(0, 60)}..."`,
        relatedItemId: q.id,
        relatedItemType: "question",
        severity: "high",
      });
    }
  }

  parsed.escalationFlags = escalationFlags;

  const escalateCount = escalationFlags.length;
  updateStage(
    onStage,
    "escalate",
    "Running escalation audit",
    "done",
    `${escalateCount} item${escalateCount !== 1 ? "s" : ""} flagged for human review`
  );

  // Stage 5: finalize
  updateStage(onStage, "finalize", "Finalizing results", "running");
  updateStage(
    onStage,
    "finalize",
    "Finalizing results",
    "done",
    `${parsed.decisions?.length ?? 0} decisions · ${parsed.actionItems?.length ?? 0} actions · ${parsed.unresolvedQuestions?.length ?? 0} questions`
  );

  return parsed;
}
