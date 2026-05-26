import { NextRequest, NextResponse } from "next/server";
import { runMeetingAgent } from "@/lib/agent";
import { ProcessRequest, ProcessResponse, ProcessingStage } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: ProcessRequest;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json<ProcessResponse>(
      { success: false, error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const { transcript, context } = body;

  if (!transcript || typeof transcript !== "string") {
    return NextResponse.json<ProcessResponse>(
      { success: false, error: "Missing or invalid 'transcript' field." },
      { status: 400 }
    );
  }

  const stageErrors: string[] = [];
  const stages: ProcessingStage[] = [];

  const onStage = (stage: ProcessingStage) => {
    stages.push(stage);
    if (stage.status === "error" && stage.detail) {
      stageErrors.push(`[${stage.label}] ${stage.detail}`);
    }
  };

  try {
    const result = await runMeetingAgent(transcript, context, onStage);
    return NextResponse.json<ProcessResponse>({
      success: true,
      result,
      stageErrors,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json<ProcessResponse>(
      {
        success: false,
        error: message,
        stageErrors,
      },
      { status: 500 }
    );
  }
}
