# Feature Specification: Onboarding Question Flow

**Feature Branch**: `001-question-flow`

**Created**: 2026-07-17

**Status**: Draft

**Input**: User description: "specify the first slice based on this scope — zero-state skeleton with 3-question Yes/No flow and local persistence, no task cards yet"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Answer the 3 Onboarding Questions (Priority: P1)

A first-year student opens the Mini Program for the first time. They are presented with one plain-language Yes/No question about a setup step they may have already completed. The student reads the question, taps Yes or No, and the next question appears immediately. They repeat this for all three questions. The experience is linear, focused, and requires no typing or navigation.

**Why this priority**: This is the entire M1 deliverable. Without it, there is no product. It is the entry point every student must pass through before reaching the task guidance in M2.

**Independent Test**: Can be fully tested by opening the Mini Program on a fresh device, tapping through all 3 questions, and verifying that each answer advances to the next question. Delivers value by confirming the question interaction model works.

**Acceptance Scenarios**:

1. **Given** the Mini Program is opened for the first time (no saved answers), **When** the page loads, **Then** Question 1 ("Have you collected your physical student ID card yet?") is displayed with two large, tappable buttons labeled "Yes" and "No".
2. **Given** Question 1 is displayed, **When** the student taps "Yes" or "No", **Then** the answer is saved, and Question 2 ("Have you successfully logged into the university Wi‑Fi on your phone?") appears immediately — no confirmation step, no page reload.
3. **Given** Question 2 is displayed, **When** the student taps an answer, **Then** the answer is saved, and Question 3 ("Have you uploaded all your required documents for online enrolment?") appears.
4. **Given** Question 3 is displayed, **When** the student taps an answer, **Then** the answer is saved, and a completion placeholder screen is shown indicating all questions have been answered, with a message that task guidance is coming next.

---

### User Story 2 - Resume Progress on Return (Priority: P2)

A student answers Question 1 and Question 2, then closes the Mini Program (e.g., switches to another app, or WeChat is backgrounded). Later, they reopen the Mini Program. Instead of starting over at Question 1, they are taken directly to Question 3 — the next unanswered question.

**Why this priority**: Persistence is a core requirement from the brief ("store progress locally, requiring no login and no sync"). Without it, the student would have to re-answer every time they open the app, undermining the "one thing at a time" guidance model.

**Independent Test**: Can be tested by answering Q1 and Q2, force-closing the Mini Program, reopening it, and confirming Q3 is displayed (not Q1). Delivers value independently by proving progress is durable.

**Acceptance Scenarios**:

1. **Given** the student has answered Q1 and Q2 in a prior session, **When** the Mini Program is reopened, **Then** Question 3 is displayed immediately — Q1 and Q2 are not shown again.
2. **Given** the student has answered all 3 questions in a prior session, **When** the Mini Program is reopened, **Then** the completion placeholder screen is displayed — no questions are shown.
3. **Given** the student has answered no questions, **When** the Mini Program is reopened, **Then** Question 1 is displayed (same as first visit).

---

### User Story 3 - Start from Clean State on First Visit (Priority: P3)

A student who has never used the Mini Program opens it for the first time. The app detects there are no saved answers and displays Question 1 with a clean, uncluttered screen.

**Why this priority**: This is the default first-visit experience. It is essential but trivially satisfied by the absence of saved data. Lower priority than the answer flow and persistence because it's the degenerate case of those two stories.

**Independent Test**: Can be tested by clearing all local storage and opening the Mini Program, confirming Q1 is displayed without errors. Delivers the confidence that the blank-slate path works.

**Acceptance Scenarios**:

1. **Given** no saved answers exist in local storage, **When** the Mini Program is opened, **Then** Question 1 is displayed exactly as described in User Story 1, Scenario 1.
2. **Given** no saved answers exist, **When** the screen renders, **Then** there is no flash of incorrect content, no error message, and no loading delay perceptible to the user.

---

### Edge Cases

- **Corrupted storage on launch**: If the saved answers cannot be read or parsed (e.g., corrupted JSON), the Mini Program resets to an empty state and starts from Question 1. No error message is shown to the user — the failure is silent and recovery is automatic.
- **Storage write failure (quota exceeded)**: If the device's local storage is full or unavailable, the answer is held in memory for the current session. The user can still complete all 3 questions, but progress will not persist if they close the Mini Program. No error is shown to avoid confusion; the degraded experience is silent.
- **Rapid sequential taps**: If the student taps an answer button multiple times in quick succession, only the first tap is processed. The answer advances exactly once to the next question. No duplicate answers are recorded.
- **App termination mid-answer**: If the Mini Program is terminated (force-closed by the OS) immediately after a tap but before the next question renders, the answer must still be persisted — the student should see the next unanswered question when they reopen, not the same question again.
- **Question 3 already answered before M2 arrives**: Once all 3 questions are answered, the completion placeholder is shown. There is no way to go back and change answers in this slice (Undo is deferred to M3). Reopening the app always shows the completion placeholder.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST display exactly one question at a time on screen, centered vertically, with no other content competing for attention.
- **FR-002**: Each question MUST have exactly two response buttons: "Yes" and "No", rendered as large pill-shaped tap targets (minimum 88rpx touch area, equivalent to 44pt on the WeChat platform).
- **FR-003**: Tapping a response button MUST immediately save the answer to local storage and advance to the next question without a confirmation dialog.
- **FR-004**: The 3 questions MUST be presented in a fixed, hardcoded order: (1) student ID card collection, (2) university Wi‑Fi login, (3) enrolment document upload.
- **FR-005**: On launch, the system MUST read saved answers from local storage and display the first unanswered question. If all 3 are answered, it MUST display the completion placeholder.
- **FR-006**: If saved data is corrupted or unreadable on launch, the system MUST silently reset to Question 1 without displaying an error.
- **FR-007**: If a write to local storage fails, the system MUST retain the answer in memory for the current session and continue the flow without interruption.
- **FR-008**: Tapping an answer button MUST immediately disable both buttons to prevent duplicate answers from rapid taps.
- **FR-009**: After Question 3 is answered, the system MUST display a completion placeholder indicating that all questions are complete and that task guidance is coming in a future update.
- **FR-010**: The Mini Program MUST function entirely offline — all question text, button labels, and completion messages are bundled with the app; no network requests are made.

### Key Entities

- **Question**: Represents one onboarding question. Attributes: a unique identifier, the question text (plain-language string displayed to the student), and a fixed ordinal position (1, 2, or 3).
- **Answer**: Represents a student's response to a question. Attributes: which question was answered, and a boolean value (Yes = true, No = false).
- **Progress**: The aggregate state of all answers. Represented as a collection of Answers keyed by question identifier. Persisted to local storage as a single JSON structure and restored on launch.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new student can answer all 3 questions in under 30 seconds, from app open to completion placeholder.
- **SC-002**: Progress survives app close and reopen: a student who answers Q1 and Q2, closes the app, and reopens it, is shown Q3 on the first screen within 1 second of launch.
- **SC-003**: A student who has not previously used the app sees Question 1 on first launch with no perceptible loading delay — the question appears immediately when the app opens.
- **SC-004**: If local storage is corrupted, the app silently resets to Q1 without any error message or crash — tested by manually injecting unparseable data into storage.
- **SC-005**: Tapping a response button multiple times in quick succession results in exactly one answer being recorded and exactly one transition to the next question.

## Assumptions

- The 3 canonical questions (student ID, Wi‑Fi, enrolment documents) are the correct final set for the prototype, as stated in the master plan's walking skeleton.
- The Mini Program will be developed natively with WXML/WXSS/JS for WeChat — no framework, no backend, no external dependencies.
- All question text, button labels, and completion messages are hardcoded strings. No dynamic content, no CMS, no remote config.
- The completion placeholder after Q3 is intentionally minimal — a single static message. It will be replaced by the task card screen in Milestone 2.
- There is no navigation bar, tab bar, or back button in the question flow. The flow is strictly linear (forward only, no undo in this slice).
- Students have WeChat installed on their phone and can open Mini Programs. Device is a smartphone (not desktop).
- The absence of university branding or visual identity is acceptable for this prototype slice; styling decisions use simple, high-contrast defaults.
