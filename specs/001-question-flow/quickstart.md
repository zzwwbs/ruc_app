# Quickstart: Onboarding Question Flow

**Date**: 2026-07-17 | **Plan**: [plan.md](./plan.md)

## Prerequisites

- WeChat Developer Tools installed (latest stable)
- Project opened in WeChat Developer Tools (open `/Users/zzw/WeChatProjects/ruc_app`)
- A test `appId` configured in `project.config.json` (currently `wxb8caa02265dc0188`)

## Project Setup

After implementation, the project should have this structure:

```text
ruc_app/
├── app.js              # Updated: removes login, adds answers restore
├── app.json            # Updated: pages array = ["pages/question/question"]
├── app.wxss            # Updated: minimal base styles
├── pages/
│   └── question/       # New: question flow page (4 files)
├── utils/
│   ├── questions.js    # New: hardcoded question data
│   └── storage.js      # New: storage wrapper
└── sitemap.json        # Unchanged
```

Deleted from boilerplate: `pages/index/`, `pages/logs/`, `utils/util.js`.

## Validation Scenarios

### Scenario 1: First-Visit Flow (P1)

1. In WeChat Developer Tools, click **Clear Cache** → **Clear All** to remove any stored data.
2. Click **Compile** to load the Mini Program.
3. **Expected**: Question 1 is displayed — "Have you collected your physical student ID card yet?" with Yes/No buttons centered on screen.
4. Tap **Yes**.
5. **Expected**: Question 1 disappears instantly, Question 2 appears — "Have you successfully logged into the university Wi‑Fi on your phone?"
6. Tap **No**.
7. **Expected**: Question 2 disappears, Question 3 appears — "Have you uploaded all your required documents for online enrolment?"
8. Tap **Yes**.
9. **Expected**: Completion placeholder appears — message indicating all questions answered with task guidance coming soon.

**Success**: All 3 answers flow linearly. Total time <30 seconds. No flickers, no navigation, no errors.

### Scenario 2: Resume After Close (P2)

1. Complete steps 1–6 from Scenario 1 (answer Q1 and Q2, stop at Q3).
2. In WeChat Developer Tools, click **Close** (or switch to a different Mini Program simulator tab).
3. Click **Compile** to reload the Mini Program.
4. **Expected**: Question 3 is displayed immediately — Q1 and Q2 are NOT shown.
5. Answer Q3.
6. **Expected**: Completion placeholder appears.
7. Close and recompile again.
8. **Expected**: Completion placeholder appears (all answered — no questions).

**Success**: Progress persists across sessions. No re-answering.

### Scenario 3: First Visit Clean State (P3)

1. In WeChat Developer Tools, click **Clear Cache** → **Clear All**.
2. Click **Compile** to load.
3. **Expected**: Question 1 appears immediately with no loading spinner, no flash of content, no error.

**Success**: Clean first-visit experience.

### Scenario 4: Rapid Tap Prevention (Edge Case)

1. Start from clean state (Clear Cache → Compile).
2. On Question 1, rapidly tap the **Yes** button 5+ times as fast as possible.
3. **Expected**: Only one answer is recorded. The app advances to Question 2 exactly once. No duplicate answers.

**Success**: One tap = one transition.

### Scenario 5: Storage Corruption Recovery (Edge Case)

1. Start fresh (Clear Cache → Compile).
2. In the WeChat Developer Tools **Storage** tab, manually add a key `answers` with value `{invalid json{{{`.
3. Click **Compile** to reload.
4. **Expected**: Question 1 appears (reset to empty state). No error message or crash.

**Success**: Silent recovery from corrupted data.

### Scenario 6: Offline Operation

1. In WeChat Developer Tools, go to **Network** tab and set to **Offline**.
2. Click **Compile**.
3. **Expected**: Question 1 loads and is functional. All taps work. No network error messages.

**Success**: Full offline capability.

### Scenario 7: App Termination Mid-Answer (Edge Case)

1. Start from clean state (Clear Cache → Compile).
2. On Question 1, tap **Yes**.
3. Immediately (before the next question finishes rendering), force-close the simulator or kill the Mini Program process.
4. Reopen the Mini Program.
5. **Expected**: Question 2 is displayed — the answer to Q1 was persisted before the app was terminated. Q1 is NOT shown again.

**Success**: Answer persists even if app is terminated mid-transition.
