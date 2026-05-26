# MeetingMind — Case Study Write-up

**Live agent:** [https://meeting-mind-lyart.vercel.app/](https://meeting-mind-lyart.vercel.app/) · **Code:** [https://github.com/abdulahadalikhan12/MeetingMind](https://github.com/abdulahadalikhan12/MeetingMind)

## Why this problem?

I chose meeting follow-up because it is repetitive, high-frequency, and still mostly manual in many teams. After every meeting, someone spends time converting a messy transcript into decisions, action items, owners, deadlines, and unresolved risks. This is exactly the kind of workflow where an AI agent can automate most of the work while escalating ambiguous cases.

In practice, this task is not just summarization. It involves judgment and policy checks:
- What was actually decided vs just discussed?
- Which tasks are actionable and assigned?
- Which items are risky and need human intervention?

That makes it a good fit for an **agentic** pipeline.

## Who is the user?

Primary user: project managers, team leads, and operations coordinators who run recurring team meetings and need reliable follow-up output quickly.

Usage moment: immediately after the meeting. The user pastes transcript text and receives structured execution output that can be shared directly in Slack/email.

## Architecture (Agent behavior)

MeetingMind uses a 5-stage pipeline:

1. **Validation stage (deterministic)**
   - Checks transcript size and minimum quality.
   - Rejects empty/invalid inputs with clear errors.

2. **Extraction stage (LLM)**
   - Uses Gemini (`gemini-2.5-flash-lite`) to extract:
     - decisions
     - action items (owner/deadline/priority)
     - unresolved questions
     - initial escalation hints

3. **Parsing stage (deterministic)**
   - Enforces strict JSON parsing.
   - Fails safely if malformed output is returned.

4. **Escalation audit stage (deterministic policy layer)**
   - Guarantees consistent escalation behavior:
     - no owner -> escalate
     - ambiguous action -> escalate
     - urgent unresolved question -> escalate
     - conflict/out-of-scope indicators -> escalate

5. **Output stage**
   - Renders structured UI blocks.
   - Exports to Slack and email-friendly formats.

### What decisions are autonomous vs escalated?

Autonomous (80% path):
- transcript interpretation
- action extraction
- decision extraction
- unresolved question extraction
- output formatting

Escalated (human-in-loop):
- missing ownership
- contradictory statements
- high urgency unresolved blockers
- low-confidence ambiguous commands

## Failure handling

The agent handles failure explicitly:
- invalid transcript length -> immediate validation error
- API errors/rate limits -> surfaced with actionable message
- malformed model output -> parse-safe fallback error
- ambiguous content -> flagged with escalation instead of silent assumptions

This keeps the system reliable and transparent for real users.

## What I learned

1. **LLM + deterministic policy is stronger than LLM-only**
   The model is strong at semantic extraction, but deterministic post-checks are necessary to enforce business rules consistently.

2. **Escalation quality determines trust**
   Users trust automation when the system confidently handles clear cases and escalates uncertain ones with context.

3. **Workflow usability matters as much as model quality**
   The Slack/email export and concise structured output made the tool practical for immediate team use.
