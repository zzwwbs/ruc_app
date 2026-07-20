# Implementation Plan: Onboarding Question Flow

**Branch**: `001-question-flow` | **Date**: 2026-07-17 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-question-flow/spec.md`

## Summary

Build the zero-state skeleton of the Campus Setup Guide WeChat Mini Program: a single-page question flow that presents 3 onboarding questions one at a time with large Yes/No buttons. Answers are persisted to local storage immediately on each tap. On relaunch, the app resumes at the next unanswered question. No task cards, no dependency evaluator, no undo — those arrive in M2/M3.

## Technical Context

**Language/Version**: JavaScript (ES6+), transpiled via WeChat Developer Tools (es6: true in project.config.json)

**Primary Dependencies**: None — native WXML/WXSS/JS, WeChat Mini Program APIs only (`wx.setStorageSync`, `wx.getStorageSync`)

**Storage**: `wx.setStorageSync` / `wx.getStorageSync` — synchronous local key-value storage, 10MB per Mini Program quota. Single key `answers` stores `{ q1: boolean, q2: boolean, q3: boolean }`.

**Testing**: WeChat Developer Tools simulator (built-in) for development. Manual device testing for final verification. No automated test framework — Mini Program testing is inherently manual/simulator-based.

**Target Platform**: WeChat Mini Program (iOS 12+ and Android 5.0+), within the WeChat host app. Compiled and served via WeChat's infrastructure.

**Project Type**: mobile-app (WeChat Mini Program)

**Performance Goals**: Cold launch to first visible question <1s. Answer tap to next question visible <50ms. Storage read/write <10ms (synchronous, tiny payload).

**Constraints**: Fully offline — no network requests, no external dependencies, no CDN. Storage footprint <1KB. No login, no user identity, no PII. All content hardcoded.

**Scale/Scope**: 1 new page (`pages/question/`), 2 utility modules (`utils/questions.js`, `utils/storage.js`). ~200 LOC total. Remove 2 boilerplate pages (`pages/index/`, `pages/logs/`).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The constitution template (`.specify/memory/constitution.md`) is unfilled — no explicit project principles defined there. The master-plan.md serves as the de facto constitution. Gates derived from master-plan decisions:

| Gate | Status | Evidence |
|------|--------|----------|
| Native WXML/WXSS/JS only | PASS | No framework import in plan. All code uses vanilla WeChat APIs. |
| Client-side only, no backend | PASS | Storage is `wx.setStorageSync` (on-device). No `wx.request` calls. |
| No login or authentication | PASS | `app.js` login code will be removed. No `wx.getUserInfo` calls. |
| One thing at a time | PASS | Single question displayed per screen via `wx:if` conditional rendering. |
| Hardcoded data, static rules | PASS | Questions defined in `utils/questions.js` as a static array. No remote config. |
| `wx.setStorageSync` for persistence | PASS | Storage wrapper in `utils/storage.js` uses synchronous WeChat storage API. |

**Verdict**: All gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-question-flow/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0: technical decisions and rationale
├── data-model.md        # Phase 1: entity definitions and storage schema
├── quickstart.md        # Phase 1: validation/run guide
├── contracts/           # Phase 1: storage contract
│   └── storage.md
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
app.js                   # Entry: restore progress from storage on launch
app.json                 # Page registry: pages/question/question only
app.wxss                 # Global styles: base typography, button defaults
sitemap.json             # (keep existing)
project.config.json      # (update window navigationBarTitleText)

pages/
└── question/
    ├── question.wxml    # Template: question text + Yes/No buttons + completion view
    ├── question.wxss    # Styles: centered layout, large pill buttons, spacing
    ├── question.js      # Logic: tap handlers, state management, persistence
    └── question.json    # Page config (minimal)

utils/
├── questions.js         # Hardcoded question data (array of {id, text, order})
└── storage.js           # Storage wrapper: getAnswers(), saveAnswer(), clearAnswers()
```

**Structure Decision**: Single page structure (Option 1 variant adapted for WeChat Mini Program). The `question` page handles all 3 questions by swapping content via a `currentIndex` data property — no multi-page navigation needed. `utils/` contains pure-JS modules with no Mini Program API dependencies (except `storage.js` which wraps `wx.*StorageSync`). The existing `utils/util.js`, `pages/index/`, and `pages/logs/` are removed.

## Complexity Tracking

No constitution violations. No complexity justifications needed.
