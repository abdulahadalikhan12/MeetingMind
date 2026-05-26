"use client";

import { ProcessingStage } from "@/lib/types";
import { CheckCircle, Circle, Loader2, XCircle } from "lucide-react";
import clsx from "clsx";

interface Props {
  stages: ProcessingStage[];
}

const STAGE_ORDER = ["validate", "extract", "parse", "escalate", "finalize"];

const DEFAULT_STAGES: ProcessingStage[] = STAGE_ORDER.map((id) => ({
  id,
  label: {
    validate: "Validating transcript",
    extract: "Extracting decisions, actions & questions",
    parse: "Parsing agent output",
    escalate: "Running escalation audit",
    finalize: "Finalizing results",
  }[id]!,
  status: "pending",
}));

export default function StageTracker({ stages }: Props) {
  const stageMap = new Map(stages.map((s) => [s.id, s]));

  const display = DEFAULT_STAGES.map((ds) => stageMap.get(ds.id) ?? ds);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-3">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">
        Agent Pipeline
      </p>
      {display.map((stage, idx) => (
        <div key={stage.id} className="flex items-start gap-3">
          <div className="mt-0.5 flex-shrink-0">
            {stage.status === "done" && (
              <CheckCircle className="w-5 h-5 text-emerald-400" />
            )}
            {stage.status === "running" && (
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            )}
            {stage.status === "error" && (
              <XCircle className="w-5 h-5 text-red-400" />
            )}
            {stage.status === "pending" && (
              <Circle className="w-5 h-5 text-slate-600" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className={clsx("text-sm font-medium", {
                "text-emerald-300": stage.status === "done",
                "text-blue-300": stage.status === "running",
                "text-red-300": stage.status === "error",
                "text-slate-500": stage.status === "pending",
              })}
            >
              {idx + 1}. {stage.label}
            </p>
            {stage.detail && (
              <p
                className={clsx("text-xs mt-0.5", {
                  "text-slate-400": stage.status !== "error",
                  "text-red-400": stage.status === "error",
                })}
              >
                {stage.detail}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
