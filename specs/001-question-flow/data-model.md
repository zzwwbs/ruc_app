# Data Model: Onboarding Question Flow

**Date**: 2026-07-17 | **Plan**: [plan.md](./plan.md)

## Entities

### Question

Represents one onboarding question presented to the student.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique identifier: `"q1"`, `"q2"`, `"q3"` |
| `text` | `string` | The question text displayed to the student (plain language) |
| `order` | `number` | Ordinal position (1, 2, 3) — determines display sequence |

**Validation rules**:
- `id` must be one of `"q1"`, `"q2"`, `"q3"`
- `text` must be non-empty
- `order` must be 1, 2, or 3, and unique across all Questions

**Source**: Hardcoded in `utils/questions.js` as a static array. Never modified at runtime.

---

### Answer

Represents a student's response to one question.

| Field | Type | Description |
|-------|------|-------------|
| `questionId` | `string` | References `Question.id` |
| `value` | `boolean` | `true` = Yes, `false` = No |

**Persistence**: Stored as part of the Progress entity (not individually). No separate storage key per answer.

---

### Progress

The aggregate state of all answered questions. This is the top-level entity persisted to local storage.

| Field | Type | Description |
|-------|------|-------------|
| `answers` | `Record<string, boolean>` | Map of `questionId` → `boolean`. Keys present = answered; keys absent = unanswered. |

**Storage key**: `"answers"`

**Storage format**: JSON string. Example after answering Q1 with "Yes" and Q2 with "No":

```json
{
  "q1": true,
  "q2": false
}
```

**State transitions**:

```
{}                          # First visit (no answers)
  → answer Q1              # { q1: true } or { q1: false }
  → answer Q2              # { q1: true, q2: false }
  → answer Q3              # { q1: true, q2: false, q3: true }
```

**Determining current question from Progress**:
- Count the number of keys in `answers` → that is the number of questions answered.
- The next unanswered question is at index `Object.keys(answers).length` (since questions are answered in fixed order).
- If `Object.keys(answers).length >= 3`, all questions are answered → show completion placeholder.

**Edge case handling**:
- **Storage corrupted**: `JSON.parse` fails → reset Progress to `{}` (empty answers).
- **Storage write fails**: Progress is held in page `data` in memory for current session. Lost on app close.
- **Partial data** (e.g., only `q2` exists without `q1`): The fixed-order answering guarantees this can't happen in M1 (no undo, no out-of-order answers), but if detected, treat as corrupted → reset to `{}`.

## Entity Relationships

```
Question (1) ←→ (0..1) Answer
   │
   │ A Question may have zero or one Answer per session
   │ (before answered = 0; after answered = 1)
   │
Progress ──contains──▶ Answer (0..3)
   │
   │ Progress aggregates up to 3 Answers
   │ (one per Question, in order)
```
