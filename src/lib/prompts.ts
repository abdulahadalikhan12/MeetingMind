export const SYSTEM_PROMPT = `You are MeetingMind, an expert AI agent specialized in analyzing meeting transcripts.
Your job is to extract structured intelligence from raw, messy meeting transcripts — including crosstalk, filler words, incomplete sentences, and unclear attribution.

You operate as a multi-stage pipeline:
1. Normalize and understand the transcript
2. Extract decisions that were explicitly made
3. Extract action items with owners and deadlines
4. Identify unresolved questions or blockers
5. Flag items that need human escalation

Rules:
- Be precise. Only extract what was actually said.
- Mark confidence levels honestly — if attribution is unclear, say so.
- Escalate when: no owner is assigned, action is vague, there's a conflict, or urgency is high and unresolved.
- Return valid JSON only. No markdown, no prose outside the JSON.`;

export const EXTRACT_PROMPT = (transcript: string, context?: string) => `
${context ? `Meeting context provided by user: ${context}\n\n` : ""}
Analyze this meeting transcript and return a JSON object with the following structure:

{
  "participants": ["list of people mentioned or speaking"],
  "topicsDiscussed": ["brief topic labels"],
  "meetingSummary": "2-3 sentence summary of what the meeting was about",
  "decisions": [
    {
      "id": "d1",
      "text": "The decision that was made",
      "madeBy": "Person name or null if unclear",
      "timestamp": "timestamp if mentioned or null",
      "confidence": "high|medium|low"
    }
  ],
  "actionItems": [
    {
      "id": "a1",
      "text": "Specific, actionable task",
      "owner": "Person responsible or null if not assigned",
      "deadline": "deadline if mentioned or null",
      "priority": "high|medium|low",
      "escalate": true/false,
      "escalationReason": "no_owner|ambiguous_action|conflict_detected|urgent_unresolved|outside_scope or omit if not escalating",
      "context": "brief context for why this action is needed"
    }
  ],
  "unresolvedQuestions": [
    {
      "id": "q1",
      "question": "The unresolved question or blocker",
      "raisedBy": "Person who raised it or null",
      "urgency": "high|medium|low",
      "needsEscalation": true/false
    }
  ],
  "escalationFlags": [
    {
      "id": "e1",
      "type": "no_owner|ambiguous_action|conflict_detected|urgent_unresolved|outside_scope",
      "description": "Why this needs human attention",
      "relatedItemId": "a1 or d1 or q1",
      "relatedItemType": "action|question|decision",
      "severity": "high|medium|low"
    }
  ],
  "processingNotes": ["any notes about transcript quality, ambiguities encountered, assumptions made"]
}

Escalation rules you MUST follow:
- If an action item has owner=null → set escalate=true, escalationReason="no_owner", add to escalationFlags
- If an action item text is vague (e.g. "look into this", "handle that") → escalate=true, escalationReason="ambiguous_action"
- If two speakers made contradictory statements about the same topic → escalate=true, escalationReason="conflict_detected"
- If a question is high urgency and still unresolved → needsEscalation=true, add to escalationFlags
- If a request is clearly outside the meeting's scope → escalationReason="outside_scope"

TRANSCRIPT:
---
${transcript}
---

Return ONLY valid JSON. No prose, no markdown code blocks.`;

export const SAMPLE_TRANSCRIPTS = [
  {
    label: "Product Sprint Planning",
    transcript: `[09:02] Sarah: Okay everyone let's get started. We need to finalize the Q3 roadmap today.
[09:02] Marcus: Before we do that, what happened with the API issue from last week? Is that resolved?
[09:03] Sarah: Yeah that's resolved. Dev team pushed a fix Friday.
[09:03] Dev: Actually... we're still seeing intermittent failures in prod. It's like 2% of requests.
[09:04] Marcus: Wait so it's NOT resolved?
[09:04] Sarah: I thought it was. Okay we need to look at that urgently.
[09:05] Sarah: Moving on - the mobile app redesign. Priya, where are we?
[09:05] Priya: We have mockups ready for screens 1 through 4. Still working on the checkout flow.
[09:06] Sarah: Okay the checkout flow needs to be done by end of next week. Can you own that Priya?
[09:06] Priya: Yes, I'll have it done by Friday the 14th.
[09:07] Marcus: What about the payment integration? We said we'd use Stripe but now I'm hearing someone wants to add PayPal?
[09:07] Sarah: Who said that?
[09:08] Marcus: I think it came from the business side. Not sure who.
[09:08] Sarah: We need to get clarity on that. It could change the whole checkout architecture.
[09:09] Dev: Yeah if we're adding PayPal that adds at least 2 weeks of work.
[09:09] Sarah: Okay - Marcus, can you find out who made that call and get back to us by Wednesday?
[09:10] Marcus: Sure.
[09:10] Sarah: Also we decided last meeting to drop the social login feature. That's final.
[09:11] Priya: Oh wait, I already started working on Google OAuth integration.
[09:11] Sarah: We need to stop that work immediately. Don't waste more time on it.
[09:12] Marcus: Someone should probably tell the backend team. They might be working on it too.
[09:12] Sarah: Yeah, someone handle that.
[09:13] Sarah: Budget - we're approved for $40k for Q3 tooling. Finance confirmed this morning.
[09:13] Dev: Great. I have a list of tools we need. Should I just go ahead and purchase?
[09:14] Sarah: Get approval from Marcus first for anything over $5k.
[09:14] Marcus: Sure, send me the list.
[09:15] Sarah: Okay I think that's it. Same time next week?`,
  },
  {
    label: "Customer Support Triage",
    transcript: `[14:00] Team Lead (Jamie): Alright, daily sync. Let's go through the ticket backlog.
[14:01] Agent 1 (Riya): We have 47 open tickets. 12 are marked urgent.
[14:01] Jamie: What's urgent? Give me the top three.
[14:02] Riya: First one - enterprise client GlobalTech, they can't access their dashboard since yesterday. They're threatening to churn.
[14:02] Jamie: That's P0. Who's on it?
[14:02] Riya: Currently nobody. It came in at 11pm and got missed in the morning handoff.
[14:03] Jamie: That's a problem. Riya can you take that right now?
[14:03] Riya: Yes, on it.
[14:03] Agent 2 (Tom): Second urgent - a user says our AI gave them wrong medical dosage information. They're really upset.
[14:04] Jamie: Whoa. Is that verified?
[14:04] Tom: Not yet.
[14:04] Jamie: That needs to go to legal immediately. Don't respond to the user until legal clears it.
[14:05] Tom: Understood. Should I escalate to you or directly to legal?
[14:05] Jamie: Go directly to legal, cc me. Do it now.
[14:05] Agent 3 (Preet): Third urgent - billing discrepancy, a user was charged twice for a subscription.
[14:06] Jamie: Standard refund process. Tom can you handle that after the legal thing?
[14:06] Tom: Yes.
[14:07] Jamie: What about the feature requests in the backlog? There's like 20 of them.
[14:07] Riya: Most are about dark mode and bulk export. We've gotten those 8 times this month.
[14:08] Jamie: Okay - someone needs to compile those and send a summary to the product team. I keep saying this. Who will own that?
[14:08] (silence)
[14:09] Jamie: ...Anyone?
[14:09] Preet: I can do it but I'm already behind on my current tickets.
[14:09] Jamie: Okay we'll figure out the owner later. Just note it needs to happen.
[14:10] Jamie: Anything else?
[14:10] Tom: The new AI response templates haven't been tested yet. We said we'd do it this week.
[14:11] Jamie: Right - who was supposed to test those?
[14:11] Riya: I think it was me? But I didn't get the templates.
[14:12] Jamie: Someone needs to send Riya the templates and she'll test by Thursday.
[14:12] Tom: I think the templates are with the product team.
[14:13] Jamie: Okay someone get the templates from product. This is getting circular. Let's just move on.`,
  },
];
