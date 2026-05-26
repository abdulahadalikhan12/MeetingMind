# MeetingMind — AI Meeting Workflow Agent

MeetingMind turns messy meeting transcripts into structured execution output in seconds.

It extracts:
- decisions made
- action items with owners/deadlines/priority
- unresolved questions
- escalation flags that require human review

It also exports results in Slack and email-ready formats.

## Why this project

This project was built for a workflow automation case study: automate at least 80% of a real manual workflow while escalating edge cases to humans.

Chosen workflow: **meeting follow-up operations** (manual note cleanup, decision tracking, owner assignment, and escalation).

## Live Demo

**[https://meeting-mind-lyart.vercel.app/](https://meeting-mind-lyart.vercel.app/)**

- Local: `http://localhost:3000`

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Gemini API (`gemini-2.5-flash-lite` on free tier)
- Deterministic escalation audit layer

## How It Works

1. Validate transcript quality and length
2. Extract structured decisions/actions/questions using Gemini
3. Parse strict JSON output
4. Run deterministic escalation checks (ownerless, ambiguous, urgent unresolved)
5. Render results and export to Slack/email

## Escalation Rules

Items are escalated when:
- action item has no owner
- action item is ambiguous
- conflicting statements are detected
- high-urgency unresolved question remains open
- request is out of scope

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set your key in `.env.local`:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash-lite
```

## Deployment (Vercel)

1. Push this repo to GitHub
2. Import repo at [vercel.com/new](https://vercel.com/new)
3. Add environment variables:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, default `gemini-2.5-flash-lite`)
4. Deploy

## Repository Structure

```text
src/
  app/
    api/process/route.ts
    page.tsx
  components/
    ResultsPanel.tsx
    StageTracker.tsx
  lib/
    agent.ts
    export.ts
    prompts.ts
    types.ts
WRITEUP.md
```

## Case Study Write-up

See `WRITEUP.md` for:
- why this problem
- target user
- architecture and escalation boundaries
- failure handling
- lessons learned
