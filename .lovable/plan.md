

# CardFlow MVP — Build Plan

## Summary
Build a local-first, warm/tactile-styled personal task system with photo-based card capture using AI OCR. All data stored in localStorage. Lovable Cloud used only for the AI edge function (OCR via Lovable AI).

## Architecture

```text
┌─────────────────────────────────────┐
│  React Frontend (localStorage)      │
│                                     │
│  Pages: Capture → Inbox → Focus →   │
│         Completed                   │
│                                     │
│  State: React Context + localStorage│
└──────────────┬──────────────────────┘
               │ photo upload
               ▼
┌─────────────────────────────────────┐
│  Edge Function: extract-card        │
│  Lovable AI (Gemini) processes      │
│  photo → structured Card Object     │
└─────────────────────────────────────┘
```

## Design Direction — Warm & Tactile
- Cream/warm white background (`#FAF8F5`), warm gray text
- Cards styled with subtle paper texture, soft shadows, rounded corners
- Serif or semi-serif headings (system fonts), clean sans-serif body
- Warm accent color (amber/terracotta) for actions and focus states
- Satisfying micro-animations on task completion (card slides away)

## What We'll Build

### 1. Data Layer — Context + localStorage
- **CardStore context** managing all state: cards, tasks, tags
- Card Object shape: `{ id, imageUrl, title, date, attendees[], notes, actionItems[], tags[], status, createdAt }`
- Task shape: `{ id, cardId, description, priority, completed, completedAt }`
- Persist to localStorage on every state change, hydrate on mount

### 2. Edge Function — `extract-card`
- Accepts base64 image, sends to Lovable AI (Gemini 2.5 Pro — best for image+text)
- System prompt instructs extraction of: title, date, attendees, notes, action items
- Returns structured JSON via tool calling (no freeform parsing)
- Handles 429/402 errors gracefully

### 3. Card Capture Page (`/capture`)
- Large camera/upload button — warm, inviting design
- User selects or photographs index card
- Image sent to edge function → loading state with paper-fold animation
- Returns structured card for review/edit before saving to inbox
- Inline correction UI: tap any field to fix OCR errors

### 4. Smart Inbox Page (`/inbox` — home)
- Cards displayed as stacked paper cards
- Each card shows: title, date, attendees, AI-suggested tags (project, people, type)
- Tags are editable with one tap
- "Convert to tasks" button extracts action items as discrete tasks
- Inbox zero state: warm congratulatory message
- Auto-tagging via simple keyword matching + AI suggestions from the OCR step

### 5. Focus / Prioritization Page (`/focus`)
- Three sections: **Today's Focus** / **Needs Attention** / **Backlog**
- Rules-based priority: overdue > recent + high-frequency people > older items
- Tasks show source card link, priority badge (editable)
- One-tap "Done" — card animates away satisfyingly

### 6. Completed Page (`/completed`)
- Daily summary: count of tasks done, cards processed
- Visual "completed stack" — cards pile up as a reward
- Archive list with date grouping
- Browsable but not prominent in navigation

### 7. Navigation
- Bottom tab bar (mobile-first): Capture | Inbox | Focus | Done
- Top nav on desktop with same four sections
- Badge counts on Inbox (unprocessed) and Focus (active tasks)

## File Structure
```text
src/
  contexts/CardFlowContext.tsx      — state + localStorage persistence
  types/cardflow.ts                 — Card, Task, Tag types
  pages/
    Capture.tsx                     — photo upload + OCR review
    Inbox.tsx                       — smart inbox
    Focus.tsx                       — prioritization view
    Completed.tsx                   — archive + summaries
  components/
    CardItem.tsx                    — paper-styled card component
    TaskItem.tsx                    — individual task with done action
    TagBadge.tsx                    — editable tag chip
    BottomNav.tsx                   — mobile tab bar
    PhotoUpload.tsx                 — camera/file input
    CardReview.tsx                  — OCR result editor
  lib/
    prioritize.ts                   — rules-based priority engine
    storage.ts                      — localStorage helpers
supabase/
  functions/extract-card/index.ts   — AI OCR edge function
```

## Implementation Order
1. Types, context, and localStorage persistence
2. Navigation shell with warm/tactile theme
3. Manual card creation (so the app is usable immediately)
4. Enable Lovable Cloud + create `extract-card` edge function
5. Photo capture page with OCR integration
6. Inbox with tagging and task extraction
7. Focus page with prioritization engine
8. Completed page with summaries and animations

## Technical Notes
- Lovable Cloud needed only for the AI edge function — no database tables
- Image stored as base64 data URL in localStorage (works for MVP scale)
- Priority engine is pure client-side: score = recency weight + frequency weight + deadline proximity
- No auth needed — single-user local system

