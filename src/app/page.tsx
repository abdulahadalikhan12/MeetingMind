"use client";

import { useState, useRef } from "react";
import {
  Mic,
  Zap,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import clsx from "clsx";
import StageTracker from "@/components/StageTracker";
import ResultsPanel from "@/components/ResultsPanel";
import { ProcessingStage, AgentResult } from "@/lib/types";
import { SAMPLE_TRANSCRIPTS } from "@/lib/prompts";

type AppState = "idle" | "processing" | "done" | "error";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [context, setContext] = useState("");
  const [showContext, setShowContext] = useState(false);
  const [appState, setAppState] = useState<AppState>("idle");
  const [stages, setStages] = useState<ProcessingStage[]>([]);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [error, setError] = useState<string>("");
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleProcess = async () => {
    if (!transcript.trim()) return;

    setAppState("processing");
    setStages([]);
    setResult(null);
    setError("");

    // Simulate stage updates from the server (since we can't stream them easily)
    // We'll push them manually as the request progresses
    const stageQueue: ProcessingStage[] = [];

    const pushStage = (stage: ProcessingStage) => {
      stageQueue.push(stage);
      setStages([...stageQueue]);
    };

    // Kick off validation stage visually
    pushStage({
      id: "validate",
      label: "Validating transcript",
      status: "running",
    });

    try {
      const resp = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, context: context || undefined }),
      });

      const data = await resp.json();

      if (!resp.ok || !data.success) {
        setError(data.error ?? "An unexpected error occurred.");
        setAppState("error");
        pushStage({
          id: "validate",
          label: "Validating transcript",
          status: "error",
          detail: data.error,
        });
        return;
      }

      // Show all stages as done
      const completedStages: ProcessingStage[] = [
        {
          id: "validate",
          label: "Validating transcript",
          status: "done",
          detail: `${transcript.split("\n").filter((l) => l.trim()).length} lines detected`,
        },
        {
          id: "extract",
          label: "Extracting decisions, actions & questions",
          status: "done",
        },
        { id: "parse", label: "Parsing agent output", status: "done" },
        {
          id: "escalate",
          label: "Running escalation audit",
          status: "done",
          detail: `${data.result.escalationFlags?.length ?? 0} items flagged for human review`,
        },
        {
          id: "finalize",
          label: "Finalizing results",
          status: "done",
          detail: `${data.result.decisions?.length ?? 0} decisions · ${data.result.actionItems?.length ?? 0} actions · ${data.result.unresolvedQuestions?.length ?? 0} questions`,
        },
      ];
      setStages(completedStages);
      setResult(data.result);
      setAppState("done");

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      setError(msg);
      setAppState("error");
    }
  };

  const handleReset = () => {
    setAppState("idle");
    setStages([]);
    setResult(null);
    setError("");
    setTranscript("");
    setContext("");
  };

  const loadSample = (idx: number) => {
    setTranscript(SAMPLE_TRANSCRIPTS[idx].transcript);
    setAppState("idle");
    setResult(null);
    setError("");
  };

  const charCount = transcript.length;
  const isOverLimit = charCount > 30000;
  const isTooShort = transcript.trim().length < 50 && transcript.length > 0;

  return (
    <div
      className="min-h-screen"
      style={{ background: "linear-gradient(135deg, #0a0f1e 0%, #0f172a 100%)" }}
    >
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Mic className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-base">
                MeetingMind
              </span>
              <span className="ml-2 text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full">
                AI Agent
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              GitHub
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-medium px-4 py-2 rounded-full mb-6">
            <Zap className="w-3.5 h-3.5" />
            Handles 80% of post-meeting work autonomously
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            Turn messy transcripts into
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              structured actions
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Paste any meeting transcript — crosstalk, timestamps, informal
            speech — and get clean decisions, assigned action items, and
            escalation flags in seconds.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-12 max-w-lg mx-auto">
          {[
            { value: "5 stages", label: "Agent pipeline" },
            { value: "Auto", label: "Escalation detection" },
            { value: "Slack + Email", label: "Export formats" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="text-center bg-slate-800/40 border border-slate-700/50 rounded-xl p-4"
            >
              <p className="text-white font-bold text-sm">{stat.value}</p>
              <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left: Input panel */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-300">
                  Meeting Transcript
                </h2>
                <div className="flex items-center gap-2">
                  {SAMPLE_TRANSCRIPTS.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => loadSample(i)}
                      className="text-xs px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors"
                    >
                      Sample {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={`Paste your meeting transcript here...

Example:
[09:02] Sarah: Okay let's get started. We need to finalize the roadmap.
[09:03] Marcus: What happened with the API issue?
[09:03] Sarah: That should be resolved. Moving on...`}
                className={clsx(
                  "w-full h-72 bg-slate-900/60 border rounded-xl p-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 transition-colors font-mono leading-relaxed",
                  isOverLimit
                    ? "border-red-500/50 focus:ring-red-500/30"
                    : isTooShort
                      ? "border-yellow-500/50 focus:ring-yellow-500/30"
                      : "border-slate-600 focus:ring-blue-500/30"
                )}
              />

              <div className="flex items-center justify-between mt-2">
                <span
                  className={clsx("text-xs", {
                    "text-red-400": isOverLimit,
                    "text-yellow-400": isTooShort,
                    "text-slate-600": !isOverLimit && !isTooShort,
                  })}
                >
                  {isOverLimit
                    ? `${charCount.toLocaleString()} / 30,000 — too long`
                    : isTooShort
                      ? "Transcript too short"
                      : `${charCount.toLocaleString()} characters`}
                </span>
              </div>

              {/* Optional context */}
              <button
                onClick={() => setShowContext(!showContext)}
                className="mt-4 flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
                Add meeting context (optional)
                {showContext ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {showContext && (
                <textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="e.g. This is a weekly product sync for a SaaS startup. Key stakeholders: Sarah (PM), Marcus (Eng Lead), Priya (Designer)."
                  className="mt-2 w-full h-24 bg-slate-900/60 border border-slate-600 rounded-xl p-3 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                />
              )}

              <button
                onClick={handleProcess}
                disabled={
                  !transcript.trim() ||
                  isOverLimit ||
                  appState === "processing"
                }
                className={clsx(
                  "mt-4 w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm transition-all",
                  appState === "processing"
                    ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                    : !transcript.trim() || isOverLimit
                      ? "bg-slate-700/50 text-slate-600 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20"
                )}
              >
                {appState === "processing" ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Analyze Meeting
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {appState === "done" && (
                <button
                  onClick={handleReset}
                  className="mt-2 w-full flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Start over
                </button>
              )}
            </div>

            {/* How it works */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
                How the agent works
              </p>
              <div className="space-y-2.5">
                {[
                  {
                    step: "1",
                    text: "Validates transcript length and format",
                  },
                  {
                    step: "2",
                    text: "Extracts decisions, actions & questions using Gemini 2.5 Flash Lite",
                  },
                  {
                    step: "3",
                    text: "Parses and validates structured output",
                  },
                  {
                    step: "4",
                    text: "Runs deterministic escalation audit (ownerless items, conflicts)",
                  },
                  {
                    step: "5",
                    text: "Formats results for Slack and email export",
                  },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-400 text-xs flex items-center justify-center flex-shrink-0 font-bold">
                      {s.step}
                    </span>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {s.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Stage tracker + results */}
          <div className="lg:col-span-2 space-y-4">
            {(appState === "processing" ||
              appState === "done" ||
              appState === "error") && (
              <StageTracker stages={stages} />
            )}

            {appState === "idle" && (
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 h-full min-h-[300px] flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 bg-slate-700 rounded-2xl flex items-center justify-center mb-4">
                  <Mic className="w-6 h-6 text-slate-500" />
                </div>
                <p className="text-slate-400 text-sm font-medium">
                  Pipeline ready
                </p>
                <p className="text-slate-600 text-xs mt-1">
                  Paste a transcript and click Analyze
                </p>
                <div className="mt-6 text-left space-y-2 w-full">
                  <p className="text-xs text-slate-600 font-semibold uppercase tracking-widest">
                    Escalates when:
                  </p>
                  {[
                    "Action item has no assigned owner",
                    "Action is vague or ambiguous",
                    "Conflicting statements detected",
                    "High-urgency question unresolved",
                  ].map((r) => (
                    <div key={r} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                      <p className="text-xs text-slate-500">{r}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {appState === "error" && (
              <div className="bg-red-500/5 border border-red-500/30 rounded-2xl p-5">
                <p className="text-red-300 font-semibold text-sm mb-1">
                  Processing failed
                </p>
                <p className="text-red-400/70 text-xs">{error}</p>
                <button
                  onClick={handleReset}
                  className="mt-3 flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Try again
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div ref={resultsRef} className="mt-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                Analysis Complete
              </span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>
            <ResultsPanel result={result} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-20 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-slate-600 text-xs">
            MeetingMind — Built for the Workflow Automation Case Study · Powered
            by Gemini
          </p>
        </div>
      </footer>
    </div>
  );
}
