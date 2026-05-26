"use client";

import { AgentResult } from "@/lib/types";
import { exportToSlack, exportToEmail } from "@/lib/export";
import {
  CheckCircle2,
  ListTodo,
  HelpCircle,
  AlertTriangle,
  Copy,
  Check,
  Users,
  Layers,
} from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

interface Props {
  result: AgentResult;
}

const PRIORITY_COLORS = {
  high: "bg-red-500/10 text-red-300 border-red-500/30",
  medium: "bg-yellow-500/10 text-yellow-300 border-yellow-500/30",
  low: "bg-green-500/10 text-green-300 border-green-500/30",
};

const PRIORITY_DOT = {
  high: "bg-red-400",
  medium: "bg-yellow-400",
  low: "bg-green-400",
};

const ESCALATION_LABELS: Record<string, string> = {
  no_owner: "No Owner Assigned",
  ambiguous_action: "Ambiguous Action",
  conflict_detected: "Conflicting Statements",
  urgent_unresolved: "Urgent & Unresolved",
  outside_scope: "Outside Scope",
};

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-slate-300 transition-colors"
    >
      {copied ? (
        <Check className="w-4 h-4 text-emerald-400" />
      ) : (
        <Copy className="w-4 h-4" />
      )}
      {copied ? "Copied!" : label}
    </button>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  count,
  color,
}: {
  icon: React.ElementType;
  title: string;
  count: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className={clsx("p-2 rounded-lg", color)}>
        <Icon className="w-4 h-4" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <span className="ml-auto text-xs font-medium bg-slate-700 text-slate-400 px-2.5 py-1 rounded-full">
        {count}
      </span>
    </div>
  );
}

export default function ResultsPanel({ result }: Props) {
  const slackExport = exportToSlack(result);
  const emailExport = exportToEmail(result);
  const hasEscalations = result.escalationFlags.length > 0;

  return (
    <div className="space-y-6">
      {/* Summary header */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-700/50 px-3 py-1.5 rounded-full">
            <Users className="w-4 h-4 text-slate-400" />
            {result.participants.length} participants
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-700/50 px-3 py-1.5 rounded-full">
            <Layers className="w-4 h-4 text-slate-400" />
            {result.topicsDiscussed.length} topics
          </div>
          {hasEscalations && (
            <div className="flex items-center gap-2 text-sm text-red-300 bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-full">
              <AlertTriangle className="w-4 h-4" />
              {result.escalationFlags.length} escalation
              {result.escalationFlags.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">
          {result.meetingSummary}
        </p>
      </div>

      {/* Escalation banner */}
      {hasEscalations && (
        <div className="bg-red-500/5 border border-red-500/30 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <h3 className="text-sm font-semibold text-red-300">
              {result.escalationFlags.length} Item
              {result.escalationFlags.length !== 1 ? "s" : ""} Need Human
              Attention
            </h3>
          </div>
          <div className="space-y-2">
            {result.escalationFlags.map((flag) => (
              <div
                key={flag.id}
                className="flex items-start gap-3 bg-slate-900/50 rounded-xl p-3"
              >
                <span
                  className={clsx(
                    "text-xs font-semibold px-2 py-0.5 rounded-full border mt-0.5 flex-shrink-0",
                    PRIORITY_COLORS[flag.severity]
                  )}
                >
                  {flag.severity.toUpperCase()}
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-300 mb-0.5">
                    {ESCALATION_LABELS[flag.type] ?? flag.type}
                  </p>
                  <p className="text-xs text-slate-500">{flag.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Decisions */}
      {result.decisions.length > 0 && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
          <SectionHeader
            icon={CheckCircle2}
            title="Decisions Made"
            count={result.decisions.length}
            color="bg-emerald-500/10 text-emerald-400"
          />
          <div className="space-y-3">
            {result.decisions.map((d) => (
              <div
                key={d.id}
                className="flex items-start gap-3 p-4 bg-slate-900/40 rounded-xl"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-200">{d.text}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    {d.madeBy && (
                      <span className="text-xs text-slate-500">
                        by {d.madeBy}
                      </span>
                    )}
                    <span
                      className={clsx(
                        "text-xs px-2 py-0.5 rounded-full",
                        d.confidence === "high"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : d.confidence === "medium"
                            ? "bg-yellow-500/10 text-yellow-400"
                            : "bg-slate-700 text-slate-400"
                      )}
                    >
                      {d.confidence} confidence
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Items */}
      {result.actionItems.length > 0 && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
          <SectionHeader
            icon={ListTodo}
            title="Action Items"
            count={result.actionItems.length}
            color="bg-blue-500/10 text-blue-400"
          />
          <div className="space-y-3">
            {result.actionItems.map((a) => (
              <div
                key={a.id}
                className={clsx(
                  "p-4 rounded-xl border",
                  a.escalate
                    ? "bg-red-500/5 border-red-500/20"
                    : "bg-slate-900/40 border-slate-700/50"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={clsx(
                      "w-2 h-2 rounded-full mt-2 flex-shrink-0",
                      PRIORITY_DOT[a.priority]
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200 font-medium">
                      {a.text}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{a.context}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span
                        className={clsx(
                          "text-xs px-2.5 py-1 rounded-full border font-medium",
                          a.owner
                            ? "bg-slate-700/50 text-slate-300 border-slate-600"
                            : "bg-red-500/10 text-red-300 border-red-500/30"
                        )}
                      >
                        {a.owner ? `👤 ${a.owner}` : "⚠️ Owner needed"}
                      </span>
                      {a.deadline && (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-slate-700/50 text-slate-400 border border-slate-600">
                          📅 {a.deadline}
                        </span>
                      )}
                      <span
                        className={clsx(
                          "text-xs px-2 py-0.5 rounded-full border",
                          PRIORITY_COLORS[a.priority]
                        )}
                      >
                        {a.priority}
                      </span>
                      {a.escalate && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-300 border border-red-500/30 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {ESCALATION_LABELS[a.escalationReason ?? ""] ??
                            "Escalate"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unresolved Questions */}
      {result.unresolvedQuestions.length > 0 && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
          <SectionHeader
            icon={HelpCircle}
            title="Unresolved Questions"
            count={result.unresolvedQuestions.length}
            color="bg-amber-500/10 text-amber-400"
          />
          <div className="space-y-3">
            {result.unresolvedQuestions.map((q) => (
              <div
                key={q.id}
                className={clsx(
                  "p-4 rounded-xl border",
                  q.needsEscalation
                    ? "bg-amber-500/5 border-amber-500/20"
                    : "bg-slate-900/40 border-slate-700/50"
                )}
              >
                <div className="flex items-start gap-3">
                  <HelpCircle
                    className={clsx(
                      "w-4 h-4 mt-0.5 flex-shrink-0",
                      q.needsEscalation ? "text-amber-400" : "text-slate-400"
                    )}
                  />
                  <div className="flex-1">
                    <p className="text-sm text-slate-200">{q.question}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {q.raisedBy && (
                        <span className="text-xs text-slate-500">
                          raised by {q.raisedBy}
                        </span>
                      )}
                      <span
                        className={clsx(
                          "text-xs px-2 py-0.5 rounded-full border",
                          PRIORITY_COLORS[q.urgency]
                        )}
                      >
                        {q.urgency} urgency
                      </span>
                      {q.needsEscalation && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          Escalate
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export buttons */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">
          Export Results
        </h3>
        <div className="flex flex-wrap gap-3">
          <CopyButton text={slackExport} label="Copy for Slack" />
          <CopyButton text={emailExport} label="Copy for Email" />
        </div>

        {/* Preview tabs */}
        <ExportPreview slack={slackExport} email={emailExport} />
      </div>

      {/* Processing notes */}
      {result.processingNotes && result.processingNotes.length > 0 && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
            Agent Notes
          </p>
          <ul className="space-y-1">
            {result.processingNotes.map((note, i) => (
              <li key={i} className="text-xs text-slate-500 flex gap-2">
                <span>•</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ExportPreview({ slack, email }: { slack: string; email: string }) {
  const [tab, setTab] = useState<"slack" | "email">("slack");

  return (
    <div className="mt-4">
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setTab("slack")}
          className={clsx(
            "text-xs px-3 py-1.5 rounded-lg font-medium transition-colors",
            tab === "slack"
              ? "bg-slate-600 text-white"
              : "text-slate-500 hover:text-slate-300"
          )}
        >
          Slack Preview
        </button>
        <button
          onClick={() => setTab("email")}
          className={clsx(
            "text-xs px-3 py-1.5 rounded-lg font-medium transition-colors",
            tab === "email"
              ? "bg-slate-600 text-white"
              : "text-slate-500 hover:text-slate-300"
          )}
        >
          Email Preview
        </button>
      </div>
      <pre className="text-xs text-slate-400 bg-slate-950 rounded-xl p-4 overflow-auto max-h-64 whitespace-pre-wrap font-mono leading-relaxed">
        {tab === "slack" ? slack : email}
      </pre>
    </div>
  );
}
