# Tasks: Onboarding Question Flow

**Input**: Design documents from `specs/001-question-flow/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Not requested in the feature specification — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Project Cleanup)

**Purpose**: Remove boilerplate from the default WeChat Mini Program template and configure the project for the question flow

- [X] T001 Remove boilerplate files — delete `pages/index/` (index.js, index.json, index.wxml, index.wxss), `pages/logs/` (logs.js, logs.json, logs.wxml, logs.wxss), and `utils/util.js`
- [X] T002 [P] Update `app.json` — set `pages` array to `["pages/question/question"]`, set `navigationBarTitleText` to `"Campus Setup Guide"`
- [X] T003 [P] Update `app.js` — remove `wx.login` call, remove `formatTime` reference, remove boilerplate `logs` storage code. Keep `globalData` as a minimal stub (`globalData: {}`) — no storage reads in app.js; the question page is the sole reader of storage
- [X] T004 [P] Update `app.wxss` — replace boilerplate container class with minimal base styles: full-height flex column container, base font size, smooth transitions

---

## Phase 2: Foundational (Shared Modules)

**Purpose**: Core utility modules that ALL user stories depend on — must complete before any user story work

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 [P] Create `utils/questions.js` — export a `QUESTIONS` array of 3 objects, each with `{ id: "q1"|"q2"|"q3", text: string, order: 1|2|3 }`. Questions: (1) "Have you collected your physical student ID card yet?", (2) "Have you successfully logged into the university Wi‑Fi on your phone?", (3) "Have you uploaded all your required documents for online enrolment?"
- [X] T006 [P] Create `utils/storage.js` — export three functions: `getAnswers()` (read key `"answers"` via `wx.getStorageSync`, JSON.parse, return `{}` on missing or corrupted data), `saveAnswer(id, value)` (read current answers, set the new key-value, write via `wx.setStorageSync` wrapped in try/catch — on failure keep in-memory, continue silently), `clearAnswers()` (remove key `"answers"` via `wx.removeStorageSync`). Use synchronous storage APIs only.

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 - Answer the 3 Onboarding Questions (Priority: P1) 🎯 MVP

**Goal**: Display one question at a time with large Yes/No buttons. Tapping a button saves the answer and advances to the next question. After Q3, show a completion placeholder. This is the full linear question flow.

**Independent Test**: Open the Mini Program on a fresh device, tap through all 3 questions, verify each answer advances to the next question, and the completion placeholder appears after Q3. See quickstart.md Scenario 1.

### Implementation for User Story 1

- [X] T007 [US1] Create `pages/question/question.json` — minimal page config: `{ "usingComponents": {} }`
- [X] T008 [P] [US1] Create `pages/question/question.wxml` — two conditional views via `wx:if`:
  - **Question view** (when `currentIndex < questions.length`): question text centered vertically, two large pill-shaped `<button>` elements labeled "Yes" and "No" below the text, both bound to `handleTap` with `data-value="{{true}}"` and `data-value="{{false}}"`. Buttons disabled when `processing` is true.
  - **Completion placeholder** (when `currentIndex >= questions.length`): centered message "Your answers have been saved. Task guidance is coming soon."
- [X] T009 [P] [US1] Create `pages/question/question.wxss` — style the question view with centered vertical layout using flexbox (`display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh`). Large pill-shaped Yes/No buttons (`border-radius: 50rpx; width: 80%; padding: 24rpx; font-size: 36rpx`). Yes button: green background; No button: outline style. Disabled state: reduced opacity. Completion placeholder: centered text with subdued styling.
- [X] T010 [US1] Create `pages/question/question.js` — page logic using `Page({})`:
  - **data**: `currentIndex: 0`, `questions: []` (loaded from `utils/questions.js` on `onLoad`), `answers: {}`, `processing: false`
  - **onLoad()**: Import `QUESTIONS` from `utils/questions.js`, import `getAnswers` and `saveAnswer` from `utils/storage.js`. Set `questions = QUESTIONS`. Read saved answers via `getAnswers()`, set `answers` and compute `currentIndex = Object.keys(savedAnswers).length`. Call `this.setData()` to render.
  - **handleTap(e)**: If `this.data.processing` return (debounce). Set `processing: true`, `this.setData({ processing: true })`. Extract `value` from `e.currentTarget.dataset.value`. Determine `questionId = "q" + (this.data.currentIndex + 1)`. Call `saveAnswer(questionId, value)` from storage. Update `answers` in data, increment `currentIndex`. If `currentIndex >= 3`, show completion placeholder. Call `this.setData({ answers, currentIndex, processing: false })` to render next state.

**Checkpoint**: User Story 1 should be fully functional — a student can tap through all 3 questions and see the completion placeholder. See quickstart.md Scenario 1.

---

## Phase 4: User Story 2 - Resume Progress on Return (Priority: P2)

**Goal**: When a student closes and reopens the Mini Program, they resume at the next unanswered question — not back at Q1. Answers persist across sessions via local storage.

**Note**: The implementation of storage restore is in T010 (`onLoad` reads `getAnswers()` and computes `currentIndex`). This phase validates that the restore path works end-to-end.

**Independent Test**: Answer Q1 and Q2, force-close the Mini Program, reopen — Q3 appears, not Q1. Answer Q3, close, reopen — completion placeholder appears. See quickstart.md Scenario 2.

### Validation for User Story 2

- [X] T011 [US2] Verify storage restore works end-to-end — confirm `pages/question/question.js` `onLoad` calls `getAnswers()` and computes `currentIndex` from the count of saved answer keys. If any answers exist, the page starts at the next unanswered question; if all 3 exist, the completion placeholder shows immediately. Validate with quickstart.md Scenario 2.

**Checkpoint**: Progress persists across app close/reopen. Students never re-answer questions they've already completed.

---

## Phase 5: User Story 3 - Start from Clean State on First Visit (Priority: P3)

**Goal**: A student who has never used the Mini Program sees Question 1 on first launch with no errors, no flicker, and no loading delay.

**Note**: The empty-state path is implemented in T010 (`getAnswers()` returns `{}` → `currentIndex = 0`). This phase validates the clean-launch experience.

**Independent Test**: Clear all local storage, open the Mini Program — Question 1 appears instantly with no error messages. See quickstart.md Scenario 3.

### Validation for User Story 3

- [X] T012 [US3] Verify clean launch path — confirm that when `getAnswers()` returns `{}` (no saved data), the question page `onLoad` sets `currentIndex = 0` and renders Question 1. Confirm no console errors, no UI flicker, no unexpected state. Validate with quickstart.md Scenario 3.

**Checkpoint**: All three user stories should now be independently functional — first visit, answer flow, and resume.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Edge case handling and final validation

- [X] T013 [P] Verify corrupted storage handling — `getAnswers()` must catch `JSON.parse` errors and return `{}`. After detecting corruption, also call `wx.setStorageSync('answers', '{}')` to repair the storage key, preventing repeated corruption hits. Validate by injecting invalid JSON into the `"answers"` storage key via WeChat Developer Tools, then reloading. App should show Q1 without errors on first and subsequent launches. See quickstart.md Scenario 5.
- [X] T014 [P] Verify storage write failure handling — `saveAnswer()` must catch `wx.setStorageSync` errors and continue with in-memory state. Validate by manually testing the try/catch path. User should complete the flow without interruption.
- [X] T015 [US1,US2,US3] Run all quickstart.md validation scenarios (1–7) on WeChat Developer Tools simulator:
  - Scenarios 1–3: Core user story flows (answer, resume, first-visit)
  - Scenario 4: Rapid tap prevention
  - Scenario 5: Storage corruption recovery
  - Scenario 6: Offline operation (Network tab → Offline mode)
  - Scenario 7: App termination mid-answer (force-close simulator during answer transition, confirm persisted on reopen)
  - **Holistic E2E**: Clean state → answer all 3 in order → close → reopen → verify completion placeholder → check Network tab for zero network calls
  - **Timing measurements**: Use the WeChat Developer Tools Performance panel to verify SC-001 (full 3-question flow <30s), SC-002 (resume to Q3 <1s after reopen), and SC-003 (first-launch Q1 appears with no perceptible delay)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion
- **User Story 2 (Phase 4)**: Depends on User Story 1 completion (leverages same page code)
- **User Story 3 (Phase 5)**: Depends on User Story 2 completion (same code path, different entry state)
- **Polish (Phase 6)**: Depends on all user stories

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational — no dependencies on other stories. Self-contained page code.
- **User Story 2 (P2)**: Depends on US1 (the page `onLoad` storage restore is implemented in T010, US2 validates it end-to-end)
- **User Story 3 (P3)**: Depends on US2 (the empty-state path uses the same storage restore logic, just with empty data)

### Within Each Phase

- Phase 1: T001 first (deletes files), then T002–T004 in parallel (different files)
- Phase 2: T005 and T006 in parallel (different files, no cross-dependency)
- Phase 3: T007 first (creates directory structure), T008 and T009 in parallel (WXML and WXSS are independent), T010 last (depends on all others)
- Phase 4: T011 standalone within phase (validation task)
- Phase 5: T012 standalone within phase (validation task)
- Phase 6: T013 and T014 in parallel (different edge cases), T015 last (full validation)

### Parallel Opportunities

- T002, T003, T004 can run in parallel (all in Phase 1, different files)
- T005, T006 can run in parallel (Phase 2, different files)
- T008, T009 can run in parallel (Phase 3, WXML and WXSS are independent)
- T013, T014 can run in parallel (Phase 6, different edge cases)

---

## Parallel Example: Phase 1

```bash
# After T001 (cleanup), launch these together:
Task: "Update app.json in app.json"
Task: "Update app.js in app.js"
Task: "Update app.wxss in app.wxss"
```

## Parallel Example: Phase 2 + Phase 3

```bash
# Phase 2 - Launch together:
Task: "Create utils/questions.js"
Task: "Create utils/storage.js"

# Phase 3 (after Phase 2) - Launch together:
Task: "Create pages/question/question.wxml"
Task: "Create pages/question/question.wxss"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T004)
2. Complete Phase 2: Foundational (T005–T006)
3. Complete Phase 3: User Story 1 (T007–T010)
4. **STOP and VALIDATE**: Test the full question flow (quickstart.md Scenario 1)
5. Demo the MVP: a student can tap through all 3 questions and see completion

### Incremental Delivery

1. Setup + Foundational → Foundation ready (Minimal runnable app, but no UI yet)
2. Add User Story 1 → Test independently → **MVP** (Full question flow)
3. Add User Story 2 → Test independently → Progress persists across sessions
4. Add User Story 3 → Test independently → Clean first-visit experience
5. Polish → All edge cases handled + full validation

### Single Developer Strategy

Execute sequentially: Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6

Each phase is small enough (~1–3 real implementation tasks) that a single developer can complete the entire feature in one sitting. Estimated total: ~200 LOC across all files.

---

## Notes

- [P] tasks = different files, no dependencies — can be implemented simultaneously
- [Story] label maps task to specific user story for traceability (US1, US2, US3)
- Each user story has independent test criteria per quickstart.md
- No test framework is used — validation is manual via WeChat Developer Tools simulator
- Commit after each phase completion
- Stop at any checkpoint to validate the increment independently
