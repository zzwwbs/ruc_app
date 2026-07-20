# Master Plan: Campus Setup Guide (WeChat Mini Program)

## 1. Planning Status

### Evidence Used
- MoSCoW priorities from the brief: 4 Must-haves, 1 Should, 1 Could, 4 Won't-this-time exclusions
- Walking skeleton: 3 Yes/No questions → hardcoded dependency evaluator → single task card with "Done" button
- Storyboard: 6-step primary journey with user emotions (relief, confidence, triumph), edge cases, and data needs
- Brief explicitly states no backend, no login, no sync, no live data — all logic and storage is client-side

### Clarifications Supplied
- Architecture pattern selected: Page-based Modular Monolith
- Technical pathway selected: Native WXML/WXSS/JS (WeChat Mini Program)
- Both selected by the user from presented candidates

### Recommendations Made
- Use `wx.setStorageSync` for local persistence — maps directly to the brief's "store progress locally in the phone browser, requiring no login and no sync" for the Mini Program context
- Organise as a modular monolith with two pages (`pages/`), shared logic in `utils/`, and no third-party dependencies
- Hardcode all task data and dependency rules as static JSON/JS — consistent with the brief's "manually hardcoded for a generic student"

### Unresolved Assumptions
- The brief does not provide an explicit "Problem and User" section or user persona; these are inferred from the storyboard context (new student arriving on campus, feeling overwhelmed by scattered setup tasks)
- The brief does not specify the Mini Program's `appId` or whether it must pass WeChat review — these are deployment concerns outside the plan's scope
- The brief references "3 plain-language Yes/No questions" but the walking skeleton lists specific questions about ID card, Wi-Fi, and document upload; assumed these are the canonical three questions for the prototype
- Location hints use "static mapping" — it is assumed the mapping is a hardcoded lookup keyed by task ID, not a real map API
- The brief is silent on accessibility (font sizing, screen reader support) — deferred to SDD phase
- No branding, university name, or visual identity is specified — deferred

---

## 2. Product — Lightweight PRD

### Problem and User

- **Problem:** New university students arrive on campus and must complete 10–20 scattered administrative setup steps (ID card collection, Wi‑Fi, enrolment documents, banking letters, module registration). Information is fragmented across websites, emails, and word-of‑mouth. Students don't know what to do next, in what order, or where to go — causing anxiety, wasted time, and missed deadlines.
- **User / Persona:** A first-year student (fresher) arriving on campus for welcome week. Using a smartphone. Tech‑comfortable but unfamiliar with the university's specific processes. Wants one clear instruction at a time, not a checklist of everything.
- **Evidence:** Inferred from the storyboard's emotional arc ("relieved to see one concrete question," "rush of relief — finally a single clear instruction, no more scavenger hunt," "triumphant and confident"). The brief notes the purpose is to address a real student pain point (referencing C027).

### Product Goal

Give a new student exactly one actionable task at a time, in the correct dependency order, so they feel guided rather than overwhelmed on arrival day.

### Core Demo Flow

1. Student opens the Mini Program from a welcome email QR code or campus WeChat share
2. Mini Program displays Question 1: "Have you collected your physical student ID card yet?" with large Yes/No buttons
3. Student answers → Mini Program saves answer locally and immediately shows Question 2: "Have you successfully logged into the university Wi‑Fi on your phone?"
4. Student answers → Mini Program saves and shows Question 3: "Have you uploaded all your required documents for online enrolment?"
5. Student answers → Mini Program evaluates hardcoded dependency rules and displays one task card (e.g., "Collect your student ID — Building B, ground floor") with a large "Done" button
6. Student completes the task in real life, returns, taps "Done" → progress is saved, next task card appears
7. Student repeats until all tasks are complete → Mini Program displays a summary: "You are ready for week one!"

### Must-Haves

- [x] 3 plain‑language Yes/No questions about setup steps already completed
- [x] Generate a single, numbered, dependency‑ordered list of remaining tasks based on those answers
- [x] Large "Done" button on the current task to mark it complete and reveal the next task
- [x] Store progress (answered questions and ticked‑off tasks) locally, requiring no login and no sync

### Non-Goals

- Push notifications, cross‑device sync, integration with university systems, sharing progress with others
- Real‑time timetable or map data — all location hints are static
- Login or authentication of any kind
- Backend server or cloud database
- Multi‑platform support (WeChat Mini Program only)
- Personalisation beyond the 3 questions (no accommodation type, international status, course‑specific branching)

### Walking Skeleton

**Input:** Student answers 3 Yes/No questions (ID card, Wi‑Fi, enrolment documents).
**Core logic:** Hardcoded dependency evaluator reads answers, determines the highest‑priority incomplete task.
**Output:** A single task card with a task label, a location hint, and a "Done" button.
**Touches:** WXML/WXSS pages → JS logic (questions → evaluator → task sequencer) → `wx.setStorageSync` for persistence.
**Faked:** Dependency rules are hardcoded JS. Task descriptions and location hints are static strings. No live university data.

### Prototype Success Evidence

- A student can complete the full question‑to‑task‑to‑done flow without leaving the Mini Program
- Tapping "Done" always reveals the next correct task in dependency order
- Closing and reopening the Mini Program preserves all progress (answers + completed tasks)
- The flow matches the storyboard's 6‑step journey exactly
- One uninstructed student should complete it in under 2 minutes

---

## 3. UX

### Experience Principles

- **One thing at a time.** Show exactly one question or one task per screen. No lists, no tabs, no navigation complexity.
- **Tap, don't type.** Every interaction is a large tap target (Yes/No, Done, Undo). No text input, no forms.
- **Progress is always visible.** After the questions phase, the student always knows which task is current and what's coming next.
- **Forgiving.** Undo support for accidental taps. No punishment for wrong answers — the student can restart or adjust.

### Design Language

Mobile‑first, high‑contrast, large typography. Inspired by WeChat's native design patterns (e.g., WeChat Pay confirmation screens, mini‑program card layouts). Generous whitespace. Primary colour: a calm, university‑friendly blue or green (deferred to branding). All tap targets ≥ 44pt. Rounded card containers for task content. Emoji or icon per task category (optional enhancement, not in walking skeleton).

### Interaction Guidelines

- **Questions phase:** One question at a time, centered vertically. Two large pill‑shaped buttons (Yes / No). Tapping an answer advances immediately — no confirmation step.
- **Task phase:** Single card fills the screen. Task label at top. Location hint in smaller, subdued text below. Large "Done" button pinned to bottom. After "Done" is tapped, the card transitions to the next task with a brief animation (slide or fade).
- **Undo:** A small "Undo" link or icon below the "Done" button or on the summary screen. Tapping it reopens the previous task card and marks it incomplete.
- **Summary:** A vertical list of completed tasks with checkmarks, plus a headline message. Below it: "Restart" link to clear all progress and begin again.
- **Navigation:** No tab bar, no back button, no hamburger menu. The flow is linear. The only navigation is forward ("Done") or backward ("Undo").

### Screen Inventory

| Screen | Purpose | Key States |
|--------|---------|------------|
| Question 1, 2, 3 | Collect Yes/No answer for each setup step | Default: question + Yes/No buttons. Tapped: brief highlight before advancing. Empty: first visit, no prior answer. |
| Task Card (looping) | Display current highest‑priority incomplete task with location hint and "Done" button | Default: task visible with Done button. Completed: transitions to next task. Empty: all tasks done → summary. |
| Summary | Display all completed tasks with confirmation message | Default: list of completed tasks with green checks. Empty: no tasks completed (should not be reachable in normal flow). Restart link visible. |

### Primary Journey

**Step 1 — Arrival:** Student taps the Mini Program link from a welcome email or QR code. Page loads and displays Question 1 with large Yes/No buttons. If page fails to load (no mobile data), display a friendly offline message with a retry button (edge case from storyboard).

**Step 2 — Answering Questions:** Student reads Question 1, taps Yes or No. Answer is saved to `wx.setStorageSync`. Question 2 appears instantly. Repeat for Question 3.

**Step 3 — First Task Card:** After Question 3 is answered, the dependency evaluator runs synchronously. If ID=No → first task is "Collect your student ID — Building B, ground floor." The card fills the screen with the task label, location hint, and a large green "Done" button.

**Step 4 — Completing Tasks:** Student physically completes the task, returns to the Mini Program, taps "Done." The task is marked complete in storage. The evaluator re-runs, finds the next incomplete task, and the card updates.

**Step 5 — Completion:** When all tasks are complete, the card transitions to a summary screen: "You are ready for week one! Here is everything you've completed." All completed tasks listed with checkmarks. Undo link available for each.

### Empty, Loading, and Error States

| State | Screen | Behaviour |
|-------|--------|-----------|
| Empty (first visit) | Question 1 | Display question with Yes/No. No prior state exists — this is the expected entry point. |
| Empty (all tasks done) | Task Card → Summary | Evaluator finds no incomplete tasks. Automatically redirect to Summary screen. |
| Loading | Any → Any | Inline spinner or skeleton card during page transitions. Transitions should be near‑instant (all data is local). |
| Loading (initial) | Arrival | Brief splash or WeChat's default loading. Disappears once `App.onLaunch` completes. |
| Error (network failure) | Arrival | Mini Program fails to load its static bundle due to no connection. Display "Unable to load. Please check your connection." with a retry button. |
| Error (storage full/denied) | Any write to storage | WeChat `wx.setStorageSync` can throw on quota exceeded. Catch silently and continue in‑memory; warn user that progress won't persist if they close. |
| Error (corrupted storage) | App launch | If `wx.getStorageSync` returns unparseable data, reset to empty state and start from Question 1. |

---

## 4. Architecture — ADR

### Prototype Pattern

**Type:** Evolutionary
**Architecture:** Page‑based Modular Monolith (WeChat Mini Program)
**Rationale:** The walking skeleton is shippable and each increment (question flow → task flow → undo → summary) adds value. The page‑based structure matches WeChat's native routing model — no framework required. Evolutionary lets each MoSCoW layer build on the prior without discarding.

### Selected Approved Pathway

**Pathway:** Native WXML/WXSS/JS
**Reason:** Selected by the user from two architecture pattern options and four pathway options. Native was chosen over Taro, uni‑app, and WeChat Cloud Base because the walking skeleton requires no backend, no sync, no cross‑platform support, and no component library. The brief's constraints (no login, no server, local storage only) make native WXML/WXSS/JS the smallest sufficient stack. Any framework would add build tooling and dependency weight without benefit.

### System Boundary

- **In scope:**
  - 2 Mini Program pages: question flow (page 1) and task card + summary (page 2), or 3 pages (questions, tasks, summary)
  - Shared `utils/` module: dependency evaluator, task sequencer, storage wrapper
  - Static task data: task labels, dependency rules, location hints — all hardcoded JSON/JS
  - `wx.setStorageSync` for answers and task completion state
  - Undo mechanism (Could priority)
- **Out of scope:**
  - Any backend server, API, or cloud function
  - WeChat login, `wx.getUserInfo`, or any identity mechanism
  - `wx.request` to any external endpoint
  - Push notifications, subscriptions, template messages
  - Cross‑device sync or cloud storage
  - Map component or location services
  - Sharing, forwarding, or social features
- **External integrations:**
  - None. The Mini Program is fully self‑contained.

### Data Model and Storage

**Entities:**

```
Answer {
  questionId: "q1" | "q2" | "q3"
  value: boolean  // Yes=true, No=false
}

Question {
  id: "q1" | "q2" | "q3"
  text: string     // e.g. "Have you collected your physical student ID card yet?"
  order: number    // 1, 2, 3
}

Task {
  id: string       // e.g. "collect_id", "setup_wifi", "upload_docs"
  label: string    // e.g. "Collect your student ID"
  location: string // e.g. "Building B, ground floor"
  dependsOn: string[]  // task IDs that must be completed first
  requiresAnswer: { questionId: string, value: boolean } | null  // skip if answer matches
}

Progress {
  answers: { [questionId]: boolean }
  completedTasks: string[]  // ordered list of completed task IDs
}
```

**Storage mechanism:** `wx.setStorageSync('answers', ...)` and `wx.setStorageSync('completedTasks', ...)`. Both stored as JSON strings under separate keys. Read on `App.onLaunch` to restore state. Written synchronously after each interaction (answer tap, Done tap, Undo tap).

**Mocked:** All task data is hardcoded in a static JS file. No dynamic loading from a server.

### AI Boundary

- **In scope:** None. The brief's storyboard AI role column is blank for every step.
- **Out of scope:** Any AI, ML, recommendation engine, or natural language processing.
- **Mocked:** Not applicable.

The dependency evaluator is a hardcoded rule engine (if‑else or lookup table), not an AI system. This is consistent with the walking skeleton's "hardcoded dependency evaluator" and the planning rule: "Do not introduce AI where a simpler rule would work."

### Mocked Components

| Component | Reason for Mocking | Mock Strategy |
|-----------|-------------------|---------------|
| Task data (labels, locations, dependencies) | No live university data source; brief says "static placeholder text" | Hardcoded JS object with task definitions. Location hints are plain strings, not map coordinates. |
| Dependency evaluator | Brief says "manually hardcoded for a generic student"; real university dependency logic is unknown and out of scope | Hardcoded function (`evaluateNextTask(answers, completedTasks)`) using if‑else or priority‑queue logic |
| University branding / copy | Not specified in brief | Use generic placeholder names ("Building B", "Student Services Building") |
| External APIs | None are used — the Mini Program is entirely client‑side. If future milestones introduce a backend, mock it with static data. | Not applicable for walking skeleton. |

### Privacy and Security Constraints

- **No personal data collected.** Answers (Yes/No) are not PII. No login, no `wx.getUserInfo`, no form fields for name or student ID.
- **Data stays on device.** `wx.setStorageSync` is local to the user's WeChat instance. No data leaves the phone.
- **Compliance:** No GDPR/CCPA implications since no data is transmitted. WeChat's `wx.setStorageSync` quota is 10MB — the prototype stores <1KB.
- **Edge case:** If the user shares their screen or phone, progress is visible. This is acceptable for the prototype — the progress data contains no sensitive information (only "Have you collected your ID? Yes" type data).

### Alternatives Considered

| Alternative | Rejected Because |
|-------------|-----------------|
| Taro (React) or uni‑app (Vue) | Walking skeleton has 2–3 pages and no cross‑platform requirement. Added build tooling, dependency weight, and abstraction without benefit. |
| WeChat Cloud Base (Cloud DB + Cloud Functions) | Brief explicitly excludes backend, sync, and cross‑device. Cloud adds login coupling and network dependency the walking skeleton must avoid. |
| Multi‑page with tab bar navigation | Brief's flow is linear (question → task → task → ... → summary). Tab bar adds navigation complexity that contradicts the "one thing at a time" principle. |
| Storing progress on a remote server | Brief says "no login and no sync." Remote storage requires identity and connectivity — both excluded. |
| Generating task list with AI / LLM | Brief's AI role column is blank. Dependency logic is simple enough for a hardcoded rule table. AI adds latency, cost, and non‑determinism the walking skeleton should not carry. |

### Rationale and Trade‑Offs

- **Local‑only persistence means no cross‑device sync.** The brief explicitly excludes this, so no sacrifice. The risk (student clears WeChat cache and loses progress) is noted in the storyboard edge cases and accepted.
- **Hardcoded tasks mean the Mini Program must be re‑submitted for review to change task content.** This is a reasonable trade‑off for a prototype. A CMS or remote config could be added in a future milestone without architectural change.
- **Single‑task‑at‑a‑time display trades overview for focus.** The brief's walking skeleton explicitly asks for one action card at a time. A candidate alternative (generating the full numbered list upfront) was considered but rejected because the brief's storyboard shows progressive reveal reducing anxiety.
- **No WeChat login means no personalisation.** The brief's walking skeleton says "any personalisation beyond the 3 questions is ignored." This is intentional, not a gap.

---

## 5. Milestones

1. **Zero‑state skeleton: Mini Program scaffold + question flow**
   - Scope: Create the Mini Program project (`app.json`, `app.js`, `app.wxss`). Build the question page: display one question at a time with Yes/No buttons. Save answers to `wx.setStorageSync`. No dependency evaluator, no task cards yet.
   - Output: A working Mini Program where a student can tap through 3 questions and see their answers persist on re‑open.
   - Dependencies: WeChat Developer Tools, a registered Mini Program `appId` (or test ID).

2. **Core logic: Dependency evaluator + first task card**
   - Scope: Implement the hardcoded dependency evaluator in `utils/evaluator.js`. Build the task card page: display the highest‑priority incomplete task with label and location hint. Show the "Done" button and wire it to mark‑complete + re‑evaluate.
   - Output: After Question 3, the first task card appears. Tapping "Done" reveals the next task in correct dependency order.
   - Dependencies: Milestone 1.

3. **Complete flow: Undo + summary + edge cases**
   - Scope: Add summary screen (shows all completed tasks). Add Undo on the task card and summary screen. Handle edge cases: storage corruption on launch (reset to empty), storage write failure (in‑memory fallback), all‑tasks‑complete redirect.
   - Output: Full storyboard journey from Question 1 to "You are ready for week one!", with Undo working correctly.
   - Dependencies: Milestone 2.

4. **Polish: Loading states, transitions, location hints**
   - Scope: Add transition animations between screens. Add loading states (skeleton/spinner for slow devices). Expand static location hints for all tasks. Final visual polish — colour, spacing, typography.
   - Output: A polished Mini Program ready for student testing.
   - Dependencies: Milestone 3.

---

## 6. Handoff

### Decisions to Keep Fixed

- [x] Mini Program, native WXML/WXSS/JS — no framework migration
- [x] Client‑side only — no backend, no cloud, no server
- [x] No login, no authentication, no `wx.getUserInfo`
- [x] `wx.setStorageSync` for all persistence
- [x] One task at a time, no list view
- [x] Hardcoded dependency rules and static task data
- [x] 3‑question setup unless future research justifies more

### Questions for the Next Specification Phase

- What are the exact visual brand assets (colours, logo, typography, university name) to apply?
- Should the 3 questions be configurable or are they fixed for all students?
- Are the 3 canonical questions (ID, Wi‑Fi, enrolment documents) the final set, or do they need review against the real onboarding process?
- What is the complete task inventory and dependency graph for the university's actual student setup process?
- Should the location hints eventually link to WeChat Maps (`wx.openLocation`), or remain as static text?
- Should the "Undo" on the summary screen allow un‑completing any past task (full undo stack) or only the most recent one?
- Is there a need for a "Restart" button to reset all progress?

### Matters Deliberately Deferred

- Dynamic task content from a CMS or remote config — requires backend, introduces network dependency
- Personalisation beyond 3 questions (accommodation type, international status, course) — adds scope the walking skeleton doesn't need
- Analytics or telemetry on completion rates — requires network and potentially privacy review
- WeChat official account integration (template messages, customer service) — requires different WeChat platform approvals
- Accessibility review (screen reader, high‑contrast mode) — important but deferred until visual design is locked
- Multi‑language support — brief implies a single‑campus, single‑language prototype
- Map integration (`wx.openLocation`) — can be added to location hints without architectural change

---

*Generated by build-plan skill. Evidence‑grounded. Method‑neutral. Ready for SDD.*
