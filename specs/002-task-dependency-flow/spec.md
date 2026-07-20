# Feature Specification: Task Dependency Flow

**Feature Branch**: `002-task-dependency-flow`

**Created**: 2026-07-20

**Status**: Draft

**Input**: User description: "create the spec 002 — M2 from the master plan: dependency evaluator + task card flow, transitioning from the question completion placeholder to showing one actionable task at a time with a Done button"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Transition from Questions to First Task (Priority: P1)

A student has just answered all 3 onboarding questions (Q1 about student ID collection, Q2 about Wi‑Fi login, Q3 about enrolment document upload). Instead of a static "coming soon" placeholder, the app immediately evaluates their answers against hardcoded dependency rules and displays their first actionable task card. This task is the highest‑priority thing they need to do next given what they've already completed. The "No" answers determine which tasks they still need to do; "Yes" answers cause those corresponding tasks to be skipped entirely because those steps are already done.

**Why this priority**: This is the central value proposition of M2. The question flow (M1) collected data; M2 transforms that data into personalised, step‑by‑step guidance. Without this transition, the app is just a questionnaire with no payoff. It is the "moment of relief" in the master plan's storyboard — the student finally gets a single clear instruction.

**Independent Test**: Answer all 3 questions with a mix of Yes and No, then verify the first task card shown matches the expected dependency order (tasks for "No" answers appear first, followed by tasks whose dependencies are now met). Delivers value independently because it proves the evaluator correctly maps answers to the task sequence.

**Acceptance Scenarios**:

1. **Given** the student answered "No" to Q1 (ID card), "Yes" to Q2 (Wi‑Fi), and "Yes" to Q3 (enrolment documents), **When** Q3 is submitted, **Then** the app shows the task "Collect your student ID card" with its location hint "Building B, ground floor" and a large "Done" button. The student ID collection task appears because Q1 was answered "No" — the student told us they haven't done it yet.

2. **Given** the student answered "Yes" to all 3 questions, **When** Q3 is submitted, **Then** all question‑gated tasks are skipped, and the app shows the first task that has no question gate and whose dependencies are satisfied (e.g., "Register for your course modules" or "Register with the campus health centre"). The dependency evaluator still runs — it just finds no question‑triggered tasks pending.

3. **Given** the student answered "No" to all 3 questions, **When** Q3 is submitted, **Then** the app shows the first question‑triggered task in fixed priority order (e.g., student ID collection before Wi‑Fi setup before document upload, or whichever dependency order the hardcoded rules specify).

---

### User Story 2 - Complete a Task and Advance to the Next (Priority: P2)

A student reads the task card, completes the task in real life (e.g., physically collects their student ID from Building B, logs into the campus Wi‑Fi), returns to the app, and taps the large "Done" button. The app marks that task as complete, saves the progress to local storage, re‑evaluates the dependency rules against the updated completion state, and immediately displays the next highest‑priority incomplete task. The student repeats this — "do one thing, tap Done, see the next thing" — until every task has been completed.

**Why this priority**: The core interaction loop. Without the "Done → next task" cycle, the app is a static display. This story delivers the progressive‑reveal guidance model that the master plan designates as the primary user experience.

**Independent Test**: From the first task card, tap "Done". Verify the first task disappears, the next task card appears with correct content, and the completed task ID is persisted to storage. Repeat for all tasks. Delivers value independently because the single‑tap advancement loop is self‑contained — it doesn't depend on the question phase once the first task is loaded.

**Acceptance Scenarios**:

1. **Given** the student is viewing task "Collect your student ID card", **When** the student taps the "Done" button, **Then** this task is marked complete in local storage, and the next eligible task (e.g., "Get your library card activated" if it depends on having the ID) appears immediately — no page reload, no confirmation dialog, no delay.

2. **Given** the student has completed all tasks except the last one, **When** they tap "Done" on the last task, **Then** the task is marked complete, and a completion placeholder is shown indicating all tasks are done (e.g., "All tasks complete. You are ready for week one!").

3. **Given** the student taps "Done" on a task card, **When** the dependency evaluator runs and finds the next eligible task, **Then** the task card updates with the new task's label and location hint. Tasks whose dependencies are not yet met are skipped until those dependencies are completed.

4. **Given** the student is viewing a task card, **When** they tap "Done" rapidly multiple times in quick succession, **Then** only the first tap is processed — exactly one task is marked complete, and the view advances exactly once. No duplicate completions are recorded.

---

### User Story 3 - Resume Partially Completed Task Flow (Priority: P3)

A student completes a few tasks, then closes the Mini Program (switches to another app, WeChat is backgrounded, or the device sleeps). Later, they reopen the Mini Program. Instead of seeing the questions again or starting from the first task, they are taken directly to their current incomplete task — the next thing they need to do. Their completed tasks and their original question answers are both persisted and restored.

**Why this priority**: This is the persistence requirement extended from M1 into M2. M1 already stores question answers across sessions. M2 must extend this to store the list of completed tasks so that both phases survive app close. Without it, the task flow would reset every time the student switches apps, undermining the "one thing at a time" model.

**Independent Test**: Answer all 3 questions, complete the first 2 tasks in the sequence, force‑close the Mini Program, reopen it. Verify the app shows the third task (the next incomplete one), not the first task or the questions. Delivers value independently because it proves the combined question + task state persists across sessions.

**Acceptance Scenarios**:

1. **Given** the student has answered all 3 questions and completed 3 out of 7 tasks in a prior session, **When** the Mini Program is reopened, **Then** the app jumps directly to the fourth task (the next incomplete one). The questions are not re‑presented, and the already‑completed tasks are not shown again.

2. **Given** the student has answered all 3 questions but completed zero tasks (e.g., they closed the app right after reaching the first task card), **When** the Mini Program is reopened, **Then** the first task card is displayed — same as when they left.

3. **Given** the student has answered some questions but not all (partial question progress from M1), **When** the Mini Program is reopened, **Then** the question phase resumes from the next unanswered question, consistent with M1 behaviour. The task phase does not begin until all questions are answered.

---

### Edge Cases

- **All questions answered "Yes" — no question‑triggered tasks**: When every question is answered "Yes", the evaluator skips all question‑gated tasks and selects the first task that has no question gate (or whose dependencies are themselves implicitly satisfied). The student still enters the task flow — they just start at a later point in the sequence.

- **All tasks already done — reopen**: If the student reopens the app after completing every task in a prior session, the completion placeholder is shown immediately, consistent with M1's behaviour for completed questions.

- **Rapid double‑tap on "Done"**: The "Done" button must be debounced the same way as the answer buttons in M1. A rapid double‑tap results in exactly one task being marked complete and exactly one transition to the next task. (The M1 debounce pattern — a `processing` flag — should be replicated.)

- **Storage write failure during "Done" tap**: If `wx.setStorageSync` fails when saving task completion (e.g., storage quota exceeded), the task is marked complete in memory for the current session. The flow continues uninterrupted. The student sees the next task. However, if they close and reopen, the failed‑to‑persist task will reappear as incomplete. No error message is shown.

- **Corrupted task storage on launch**: If the `completedTasks` storage key contains unparseable data when the app launches, the app resets to an empty completed‑tasks state (as if no tasks have been done) and the evaluator re‑runs from scratch against the question answers. The question answers themselves are validated separately (per M1). The student sees the first eligible task. No error message is shown.

- **App termination between "Done" tap and storage write**: If the OS force‑closes the Mini Program in the tiny window after the "Done" button fires its handler but before `wx.setStorageSync` completes, the current task may not be persisted. To minimise this risk, the storage write must happen before the UI update in the tap handler (same write‑before‑render pattern used in M1 for answer persistence).

- **Dependency chain where a required task was skipped by "Yes" answer**: If a student answered Q1="Yes" (already has ID), then "collect_id" is skipped. Tasks that depend on "collect_id" (e.g., "library_card", "bank_account") must still appear — the dependency is treated as satisfied because the parent task was implicitly completed via the Yes answer. The evaluator must not block downstream tasks when their dependency was skipped by a question.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After all 3 questions are answered, the system MUST evaluate the answers against hardcoded dependency rules and display the single highest‑priority incomplete task as a task card, replacing the static "coming soon" placeholder from M1.

- **FR-002**: The system MUST maintain a list of completed task IDs in local storage, separate from the question answers, so that task completion survives app close and reopen.

- **FR-003**: Each task card MUST display a task label (what the student needs to do), a location hint (where to go), and a single large "Done" button as the primary action.

- **FR-004**: Tapping the "Done" button MUST immediately mark the current task as complete in local storage, re‑evaluate the dependency rules against the updated state, and display the next highest‑priority incomplete task on screen — all within a single synchronous interaction (no page reload, no confirmation).

- **FR-005**: A task associated with a question via `requiresAnswer` MUST be skipped (treated as already completed) when the student's answer to that question indicates the step is already done; it MUST appear in the flow when the student's answer indicates the step still needs doing. For example, if Q1 asks "Have you collected your ID?" and the student answers "Yes", the "Collect your student ID" task is skipped; if they answer "No", the task appears.

- **FR-006**: A task MUST only become eligible for display when all of its dependency tasks have been either (a) explicitly marked "Done" via the button, or (b) implicitly skipped because the student answered "Yes" to the corresponding question.

- **FR-007**: When all tasks defined in the hardcoded task inventory are either completed (via "Done") or skipped (via "Yes" answers), the system MUST display a completion placeholder indicating that all tasks are done (e.g., "All tasks complete. You are ready for week one!"). This placeholder is distinct from the M1 question‑completion placeholder.

- **FR-008**: On launch, the system MUST read both saved question answers and saved completed tasks from local storage. If all 3 questions are answered, the system MUST skip the question phase entirely and display the current task card (or completion placeholder if all tasks are done). If not all questions are answered, the system MUST resume the question flow per M1 behaviour.

- **FR-009**: If the `completedTasks` storage key is missing, empty, or corrupted on launch, the system MUST silently reset to an empty completed‑tasks list and re‑evaluate from the question answers as if no tasks have been done. No error message is displayed.

- **FR-010**: The "Done" button MUST be debounced so that rapid successive taps result in exactly one task completion and exactly one view transition.

- **FR-011**: The system MUST write the completed task to storage before updating the UI to show the next task, so that if the app is terminated at any point, the current task's completion is durable.

- **FR-012**: The dependency evaluator MUST use only hardcoded rules and a static task inventory. It must not rely on any network requests, external configuration, or runtime learning.

- **FR-013**: Each task in the inventory MUST have a fixed definition including: a unique identifier, a display label, a location hint (static text), a list of task IDs it depends on, and an optional question‑answer condition that gates whether the task appears at all.

### Key Entities

- **Task**: Represents one actionable setup step. Attributes: a unique identifier, a plain‑language label (what the student must do), a static location hint (where to go), a list of dependency task IDs (which must be completed first), and an optional question‑answer gate (a question ID and boolean value; if the student's answer matches this value, the task appears in the flow; otherwise it is skipped).

- **TaskProgress**: The collection of task IDs that the student has explicitly marked as "Done". Stored as an ordered array in local storage. Restored on launch alongside the question `Answers` to determine the student's current position in the flow.

- **DependencyRule**: A hardcoded rule that connects tasks to one another. Not a stored entity — it is embedded in the Task definitions as `dependsOn` arrays and evaluated at runtime by the dependency evaluator.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After answering Q3, the first task card appears on screen within 50 milliseconds — the transition from the question completion placeholder to the first task is visually instantaneous to the student.

- **SC-002**: A student can complete the full task flow (e.g., 7 tasks) in under 2 minutes from the first task card to the final completion placeholder, assuming they tap "Done" without physical delay between tasks. The interaction cost per task is a single tap.

- **SC-003**: The dependency evaluator correctly determines the next task in all 4 boundary conditions: (a) all questions answered "No", (b) all questions answered "Yes", (c) a mixed set of Yes/No answers, and (d) mid‑flow with some tasks already completed.

- **SC-004**: A student who answers 3 questions, completes 2 tasks, closes the app, and reopens it, is shown the third task on the first screen within 1 second of launch — no questions, no completed tasks, no loading delay.

- **SC-005**: Rapidly tapping "Done" 5 times in under 1 second results in exactly 1 task being marked complete and exactly 1 transition to the next task. No duplicate completions occur.

- **SC-006**: If the `completedTasks` storage is manually corrupted with invalid JSON, the app silently recovers by resetting to an empty completed tasks list and showing the first eligible task, with no error message or crash.

---

## Assumptions

- The question flow from M1 (`001-question-flow`) is complete and unchanged. The same 3 questions (student ID, Wi‑Fi, enrolment documents) with the same Yes/No interaction model are used as input to the dependency evaluator.

- The task card screen will replace the M1 completion placeholder, or the placeholder will redirect to a new task card screen. Exactly one task is shown at a time, consistent with the master plan's "one thing at a time" principle.

- The task inventory is a static, hardcoded set of approximately 7–8 tasks covering a realistic student setup journey (ID collection, Wi‑Fi, enrolment documents, course registration, library card, bank account, health centre registration, etc.). The exact inventory and dependency graph will be defined during planning.

- All persistence uses `wx.setStorageSync` — the same synchronous local storage API used in M1. The `completedTasks` key is stored separately from the `answers` key to keep the two phases of state independent.

- The dependency evaluator is a pure synchronous function: given answers and completed task IDs, it returns the next task ID (or null if all done). It makes no network calls, reads from no external source, and is fully deterministic.

- Tasks that are skipped by "Yes" answers are treated as implicitly completed for dependency resolution purposes, meaning downstream tasks that depend on them become eligible.

- This feature does NOT include an Undo mechanism or a summary view with full task history. Those are deferred to M3 per the master plan. The completion placeholder at the end of the task flow is minimal — similar to the M1 question completion placeholder.

- The WeChat Mini Program platform, native WXML/WXSS/JS stack, and offline‑only constraint from the master plan and M1 are inherited. No new external dependencies are introduced.

- The `libVersion` target (3.17.0) and `es6` transpilation setting from `project.config.json` remain unchanged. All code uses ES6+ syntax compatible with the WeChat Developer Tools transpiler.

- No visual design assets (branding, logo, university colours) are provided. The task card uses the same high‑contrast, large‑tap‑target design language established in M1: green "Done" button (matching the green "Yes" button), large typography, centred layout, generous whitespace.
