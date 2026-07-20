# Research: Onboarding Question Flow

**Date**: 2026-07-17 | **Plan**: [plan.md](./plan.md)

## Research Topics

### 1. Single-Page vs Multi-Page Question Flow

**Decision**: Single page (`pages/question/`) with `currentIndex` state variable to swap question content.

**Rationale**: 
- WeChat Mini Program page navigation (`wx.navigateTo`) incurs ~200-300ms overhead per transition and pushes to a navigation stack, which contradicts the "no back button, linear flow" principle from the master-plan UX guidelines.
- A single page with conditional rendering (`wx:if="{{currentIndex === 0}}"`) provides instant transitions (<50ms) and maintains the forward-only constraint.
- All 3 questions share identical layout (question text + Yes/No buttons) — only the text changes. This makes a data-driven single-page approach simpler than 3 nearly-identical page files.

**Alternatives considered**:
- **3 separate pages** (`pages/q1/`, `pages/q2/`, `pages/q3/`): Rejected. Unnecessary duplication of WXML/WXSS/JS. Page navigation adds latency. Navigation stack management adds complexity.
- **Single page with `wx:for` list**: Rejected. Shows all questions at once, violating "one thing at a time" principle.

### 2. Storage API: Sync vs Async

**Decision**: Use `wx.setStorageSync` / `wx.getStorageSync` (synchronous API).

**Rationale**:
- The data payload is <1KB. Synchronous read/write completes in <10ms on all target devices.
- Synchronous writes guarantee the answer is persisted *before* the UI transitions to the next question, satisfying the "app termination mid-answer" edge case from the spec.
- The async counterparts (`wx.setStorage` / `wx.getStorage`) use callbacks, which add unnecessary complexity for a single-property write with no error recovery beyond in-memory fallback.

**Alternatives considered**:
- **Async storage with Promises**: Rejected. Adds complexity without benefit. The synchronous API is simpler and guarantees write ordering.
- **App globalData for in-memory state**: Not an alternative — used as fallback when storage write fails (FR-007), not as primary persistence.

### 3. Storage Key and Data Format

**Decision**: Single key `answers`, value is `{ q1: boolean, q2: boolean, q3: boolean }`.

**Rationale**:
- Single-key read on launch (O(1) access) vs. N separate keys.
- The boolean map format directly maps to the Answer entity: question ID as key, Yes=true/No=false as value.
- Missing key = unanswered. Empty object `{}` = first visit.
- Easy to serialize/deserialize with `JSON.stringify`/`JSON.parse`.

**Alternatives considered**:
- **Array of objects `[{questionId: "q1", value: true}, ...]`**: Rejected. Harder to look up "is q2 answered?" (requires `.find()`). Map is O(1) lookup.
- **Separate keys `answer_q1`, `answer_q2`, `answer_q3`**: Rejected. Requires 3 reads on launch instead of 1. More keys to manage/clear.

### 4. Debounce Strategy for Rapid Taps

**Decision**: Boolean `processing` flag in page data. Set to `true` on first tap, ignore all taps while `true`. Reset to `false` in `setData` callback after next question renders.

**Rationale**:
- WeChat `bindtap` events can fire multiple times if the user taps rapidly (no built-in debounce).
- A simple boolean flag is sufficient — no timer-based debounce needed since the transition is near-instant and the flag naturally resets when the new question appears.
- Setting `processing` to true also visually disables the buttons (opacity reduction or pointer-events removal) providing immediate feedback.

**Alternatives considered**:
- **Timer-based debounce (setTimeout)**: Rejected. Adds unnecessary timing complexity. The boolean flag is simpler and more reliable.
- **`catchtap` instead of `bindtap`**: Not relevant — `catchtap` prevents event bubbling but doesn't prevent the same element from receiving multiple tap events.

### 5. Error Recovery: Storage Corruption

**Decision**: Wrap `wx.getStorageSync('answers')` in try/catch. On `JSON.parse` failure or any unexpected exception, reset to `{}` and continue.

**Rationale**:
- WeChat storage values are stored as strings internally. `getStorageSync` returns the raw string. `JSON.parse` by the caller is required and can throw.
- Silently resetting (no error dialog) is specified in FR-006 and aligns with the master-plan's "forgiving" UX principle.
- The user's experience is unaffected — they simply start from Q1 as if it were their first visit.

### 6. Handling Question 3 Completion (Pre-M2)

**Decision**: Show a completion placeholder view within the same question page, triggered when `currentIndex >= questions.length`.

**Rationale**:
- M1 has no task card page yet. The completion placeholder bridges M1 and M2 cleanly.
- Using `wx:if` conditional rendering on the same page avoids a navigation to a non-existent task page.
- The placeholder displays a message like "Your answers have been saved. Task guidance is coming soon." — minimal, non-committal copy that sets expectations for M2.

**Alternatives considered**:
- **Navigate to a placeholder page**: Rejected. Creates a page that must be removed in M2. Adds navigation stack complexity.
- **Loop back to Q1**: Rejected. Confusing UX — suggests the student should re-answer.
- **Show nothing (blank screen)**: Rejected. Confusing — student doesn't know if flow is complete.

### 7. Project Cleanup: Boilerplate Removal

**Decision**: Remove `pages/index/`, `pages/logs/`, `utils/util.js`. Remove `wx.login` from `app.js`. Update `app.json` to register only `pages/question/question`.

**Rationale**:
- The default WeChat template includes a welcome page (`index`) and a logs demo page — neither serves the onboarding flow.
- `wx.login` in `app.js` makes a network request contrary to the offline constraint and is unnecessary without a backend.
- `utils/util.js` contains a `formatTime` helper used by the logs page — no longer needed.

**Files to remove**: `pages/index/` (4 files), `pages/logs/` (4 files), `utils/util.js`.

**Files to modify**: `app.js` (remove login, add storage restore), `app.json` (update pages array and title), `app.wxss` (minimal global styles).
