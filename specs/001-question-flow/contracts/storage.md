# Storage Contract: Answers

**Date**: 2026-07-17 | **Feature**: Onboarding Question Flow

## Overview

This Mini Program has no external interfaces (no APIs, no network endpoints, no inter-process communication). The only "contract" is the local storage schema consumed by the app itself on launch and across sessions.

## Storage Key

| Key | Type | Writer | Reader | Description |
|-----|------|--------|--------|-------------|
| `answers` | `string` (JSON) | `utils/storage.js` → `saveAnswer()` | `utils/storage.js` → `getAnswers()` | Persists the Progress entity across sessions |

## JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "q1": { "type": "boolean" },
    "q2": { "type": "boolean" },
    "q3": { "type": "boolean" }
  },
  "additionalProperties": false,
  "maxProperties": 3
}
```

**Constraints**:
- Keys are incremental: `q1` must exist before `q2`, `q2` before `q3` (guaranteed by the linear answer flow, no undo in M1).
- Values are booleans (`true` = Yes, `false` = No).
- Absent key = unanswered question.
- Empty object `{}` = no answers yet (first visit).

## Write Semantics

- **Operation**: `wx.setStorageSync('answers', JSON.stringify(answers))`
- **Timing**: Synchronous, called immediately in the tap handler, *before* updating the UI to the next question.
- **Atomicity**: Single `setStorageSync` call with the complete answers object. No partial writes possible.
- **Error handling**: Wrapped in try/catch. On failure, the in-memory `answers` object is still updated — the user continues the session normally. Progress is lost on app close (degraded experience, silent).

## Read Semantics

- **Operation**: `wx.getStorageSync('answers')` → `JSON.parse(result)` → `{}` on failure
- **Timing**: Called once in `pages/question/question.js` `onLoad`.
- **Error handling**: If `getStorageSync` returns a falsy value (no stored data), return `{}`. If `JSON.parse` throws (corrupted data), catch the error, overwrite the storage key with a clean `"{}"` via `setStorageSync` (self-repair), and return `{}`. The app starts from Q1 in both cases — no error surfaced to user.

## Migration Notes

- **M2 impact**: The task card evaluator (`utils/evaluator.js`) will read the same `answers` key to determine which tasks to skip (e.g., if `q1: true`, skip the "Collect ID" task). The storage schema does not change — tasks add a second key `completedTasks`.
- **M3 impact**: Undo will remove the last key from `answers` and re-save. Still fits the same schema.
- **Clearing**: A "Restart" function (M3) will call `wx.removeStorageSync('answers')` to reset to `{}`.
