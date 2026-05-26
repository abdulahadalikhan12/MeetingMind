export type Priority = "high" | "medium" | "low";
export type EscalationReason =
  | "no_owner"
  | "ambiguous_action"
  | "conflict_detected"
  | "urgent_unresolved"
  | "outside_scope";

export interface ActionItem {
  id: string;
  text: string;
  owner: string | null;
  deadline: string | null;
  priority: Priority;
  escalate: boolean;
  escalationReason?: EscalationReason;
  context: string;
}

export interface Decision {
  id: string;
  text: string;
  madeBy: string | null;
  timestamp: string | null;
  confidence: "high" | "medium" | "low";
}

export interface UnresolvedQuestion {
  id: string;
  question: string;
  raisedBy: string | null;
  urgency: Priority;
  needsEscalation: boolean;
}

export interface EscalationFlag {
  id: string;
  type: EscalationReason;
  description: string;
  relatedItemId: string;
  relatedItemType: "action" | "question" | "decision";
  severity: Priority;
}

export interface ProcessingStage {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
  detail?: string;
}

export interface AgentResult {
  decisions: Decision[];
  actionItems: ActionItem[];
  unresolvedQuestions: UnresolvedQuestion[];
  escalationFlags: EscalationFlag[];
  meetingSummary: string;
  participants: string[];
  topicsDiscussed: string[];
  processingNotes: string[];
}

export interface ProcessRequest {
  transcript: string;
  context?: string;
}

export interface ProcessResponse {
  success: boolean;
  result?: AgentResult;
  error?: string;
  stageErrors?: string[];
}
