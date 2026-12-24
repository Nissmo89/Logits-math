# Math Page ↔ Logits Connection

> Keep the interactive lesson page the agent already creates. This document defines only how that page shares learner progress with Logits and how Logits restores it later.

## 1. The rule: keep the page, add a bridge

A Math asset may remain a self-contained page made from:

```text
index.html
styles.css
app.js
```

Do not redesign the lesson, split it into a new content system, or rewrite its interactions just to connect it to Logits.

The generated page already owns:

- its explanation and worked example;
- its playground and visualisation;
- its questions and answer controls;
- its local answer checking and feedback;
- its current UI state.

Logits only needs to own:

- which learner opened the asset;
- saving the page's progress JSON;
- returning the saved JSON when the same learner opens the asset again;
- displaying the asset as completed when the page reports all required questions solved.

**One reusable Logits host + one small page-to-host message bridge is enough.** Do not add a separate backend or a new API for every Math asset.

## 2. Keep the asset folder simple

Store the files the agent already produces inside one stable asset folder:

```text
logits_math/
└── assets/
    └── modulo-and-remainders/
        ├── meta.json          # small catalog/skill metadata only
        ├── index.html         # the complete lesson page
        ├── styles.css
        └── app.js
```

The existing repository manifest identifies the asset and entry page. `meta.json` supplies the title, category and skill links needed by the Logits catalog; it does not duplicate the lesson content. The page declares the same stable ID and version in `app.js`:

```js
const LOGITS_ASSET = {
  id: 'modulo-and-remainders',
  version: 1
};
```

Use the same ID in the repository index and in the page. Do not use the title as the ID; titles can change.

For this custom-page presentation, do not require the agent to create `answers.json`, `content.md`, or `playground.json`. The answers and activity logic can stay where they already are in `app.js`. Keep the small `meta.json` required by the repository contract so Logits can discover the asset and connect its skills. This does not replace the Markdown/built-in-playground format; it simply does not force that format onto an already-working custom page.

## 3. The single data flow

```mermaid
sequenceDiagram
    participant Learner
    participant Page as Math lesson page
    participant Logits as Logits host
    participant Store as Learner progress storage

    Learner->>Logits: Open Math asset
    Logits->>Store: Load progress for this learner + asset
    Store-->>Logits: Saved progress JSON (or empty)
    Logits->>Page: INIT with saved progress
    Page->>Page: Restore answers, playground and solved states
    Learner->>Page: Interact and check answers
    Page->>Logits: PROGRESS_UPDATE with JSON snapshot
    Logits->>Store: Save snapshot
    Store-->>Logits: Save confirmation
    Logits-->>Learner: Progress retained
```

When the learner opens the same asset again, Logits sends the saved snapshot back to the page. The page restores its existing UI from that data. A solved question should look solved; the completion banner should remain visible when the required questions were already completed.

## 4. Minimal message bridge

Load the page inside a reusable iframe owned by Logits. The page must not call Logits' database or authenticated API directly. It only sends and receives messages. The Logits host handles authentication and storage.

Use one message channel and three message types:

| Direction | Type | Purpose |
|---|---|---|
| Page → Logits | `LOGITS_READY` | Tell the host the page has loaded and identify its asset/version. |
| Logits → Page | `LOGITS_INIT` | Provide saved progress, or `null` for a first visit. |
| Page → Logits | `LOGITS_PROGRESS_UPDATE` | Send the current progress snapshot after a meaningful state change. |

Every message uses this envelope:

```json
{
  "channel": "logits.math.v1",
  "type": "LOGITS_PROGRESS_UPDATE",
  "assetId": "modulo-and-remainders",
  "assetVersion": 1,
  "payload": {}
}
```

### Page: announce readiness

After the page has installed its message listener, send:

```js
window.parent.postMessage({
  channel: 'logits.math.v1',
  type: 'LOGITS_READY',
  assetId: LOGITS_ASSET.id,
  assetVersion: LOGITS_ASSET.version
}, LOGITS_PARENT_ORIGIN);
```

`LOGITS_PARENT_ORIGIN` is supplied by the Logits host at launch (or derived from the known parent origin). Use the exact origin, not `'*'`, in production.

### Logits: return saved progress

After receiving `LOGITS_READY`, the host loads the saved progress for the signed-in learner and replies:

```js
iframe.contentWindow.postMessage({
  channel: 'logits.math.v1',
  type: 'LOGITS_INIT',
  assetId: 'modulo-and-remainders',
  assetVersion: 1,
  payload: {
    progress: savedProgressOrNull
  }
}, MATH_ASSET_ORIGIN);
```

The host must check that the message came from the iframe it created, that the channel and asset ID match the asset being displayed, and that the origin is the expected asset origin. The iframe must likewise accept `LOGITS_INIT` only from the known Logits origin.

Do not pass a user ID, session cookie, access token, or other authentication secret into the page. The host already knows which learner owns the progress record.

### Page: restore the received state

The page already has a state object and a `renderAll()` function. Add one small restore function that:

1. validates the incoming state version and basic value types;
2. merges the saved state into the page's normal fresh state;
3. calls `renderAll()`;
4. enables bridge updates after initialization is complete.

The Logits snapshot takes precedence over browser `localStorage` when the page is opened inside Logits. Keep `localStorage` only as a convenient fallback for opening the HTML page directly during development. It must not be the source of truth inside Logits.

## 5. The progress JSON Logits stores

The page sends one JSON snapshot. Logits stores it against the current learner and stable asset ID. No special database table is needed for every individual question; a JSON column/document on the learner-asset progress record is sufficient.

Example for the supplied *Modulo and Remainders* page:

```json
{
  "schemaVersion": 1,
  "assetId": "modulo-and-remainders",
  "assetVersion": 1,
  "playground": {
    "n": 17,
    "d": 5,
    "touched": true
  },
  "prediction": {
    "submittedAnswer": 2,
    "isCorrect": true,
    "required": false
  },
  "activities": {
    "recognize": {
      "submittedAnswer": "lt",
      "isCorrect": true,
      "solved": true,
      "attemptCount": 1,
      "hintsUsed": 0,
      "attemptHistory": [
        { "answer": "lt", "isCorrect": true, "attempt": 1 }
      ]
    },
    "apply": {
      "submittedAnswer": 3,
      "isCorrect": true,
      "solved": true,
      "attemptCount": 2,
      "hintsUsed": 1,
      "attemptHistory": [
        { "answer": 4, "isCorrect": false, "attempt": 1 },
        { "answer": 3, "isCorrect": true, "attempt": 2 }
      ]
    },
    "transfer": {
      "submittedAnswer": 5,
      "isCorrect": true,
      "solved": true,
      "attemptCount": 1,
      "hintsUsed": 0,
      "attemptHistory": [
        { "answer": 5, "isCorrect": true, "attempt": 1 }
      ]
    }
  },
  "completion": {
    "requiredActivityIds": ["recognize", "apply", "transfer"],
    "solvedActivityIds": ["recognize", "apply", "transfer"],
    "solvedCount": 3,
    "requiredCount": 3,
    "isSolved": true
  }
}
```

This is an example of a runtime snapshot, not a file the agent must manually author. The page creates it from its current state and sends it to Logits.

Keep the submitted answer and the result for each check. To retain wrong answers as well as the final correct answer, add a small `attemptHistory` array to each question's state and append one entry inside the existing answer-check function. Do not record every keystroke; record an answer when the learner presses **Check answer** (and when a prediction is explicitly checked).

## 6. Completion: which questions count?

Each page must define its required question IDs explicitly. An asset is solved when every required activity has been checked and is correct:

```js
const REQUIRED_ACTIVITY_IDS = ['recognize', 'apply', 'transfer'];

function isAssetSolved(state) {
  return REQUIRED_ACTIVITY_IDS.every(
    id => state.practice[id]?.status === 'solved'
  );
}
```

For the supplied page, the three practice cards are required. The prediction question is formative and is **not** required for completion, matching the page's current `renderProgress()` behavior.

Do not mark an asset solved merely because the learner opened it, moved a slider, selected an option, or typed an answer. The learner must check the answer and the page must mark that activity `solved`.

Include the completion summary in every progress snapshot. Logits can then show the asset as `In progress` or `Solved` without understanding the page's internal UI.

## 7. Where to connect this in the current `app.js`

The supplied page already has almost all required logic. Preserve its UI and calculations. Add only these small integration points:

| Existing code | Small addition |
|---|---|
| `freshPractice()` | Add `attemptHistory: []` to each question state. |
| `checkPractice(key)` | After checking, append `{ answer, isCorrect, attempt, hintsUsed }` to that question's history. |
| `getSolvedCount()` / `renderProgress()` | Reuse the existing completion rule; include the completion summary in the snapshot. |
| `saveState()` | Continue local save for standalone preview, and send a debounced `LOGITS_PROGRESS_UPDATE` snapshot when running inside Logits. |
| Initial render | Wait for `LOGITS_INIT` when embedded, restore the supplied state, then call `renderAll()`. |
| `resetLesson()` | Save/send the fresh state after reset so the visible page and Logits record stay in sync. |

A minimal page-side sender can look like this:

```js
let logitsInitialized = false;
let progressSendTimer = null;

function buildProgressSnapshot() {
  const activityIds = Object.keys(state.practice); // include optional questions too
  const requiredActivityIds = ['recognize', 'apply', 'transfer'];
  const solvedActivityIds = requiredActivityIds.filter(
    id => state.practice[id]?.status === 'solved'
  );

  return {
    schemaVersion: 1,
    assetId: LOGITS_ASSET.id,
    assetVersion: LOGITS_ASSET.version,
    playground: {
      n: state.n,
      d: state.d,
      touched: state.touched
    },
    prediction: {
      submittedAnswer: state.prediction.selected,
      isCorrect: state.prediction.status === 'correct',
      required: false
    },
    activities: Object.fromEntries(activityIds.map(id => {
      const item = state.practice[id];
      return [id, {
        submittedAnswer: item.selected !== undefined ? item.selected : item.value,
        isCorrect: item.status === 'solved',
        solved: item.status === 'solved',
        required: requiredActivityIds.includes(id),
        attemptCount: item.attempts,
        hintsUsed: item.hintsShown,
        attemptHistory: item.attemptHistory ?? []
      }];
    })),
    completion: {
      requiredActivityIds,
      solvedActivityIds,
      solvedCount: solvedActivityIds.length,
      requiredCount: requiredActivityIds.length,
      isSolved: solvedActivityIds.length === requiredActivityIds.length
    }
  };
}

function sendProgressToLogits() {
  if (!logitsInitialized || window.parent === window) return;

  window.parent.postMessage({
    channel: 'logits.math.v1',
    type: 'LOGITS_PROGRESS_UPDATE',
    assetId: LOGITS_ASSET.id,
    assetVersion: LOGITS_ASSET.version,
    payload: buildProgressSnapshot()
  }, LOGITS_PARENT_ORIGIN);
}

function scheduleProgressSync() {
  if (!logitsInitialized || window.parent === window) return;
  clearTimeout(progressSendTimer);
  progressSendTimer = setTimeout(sendProgressToLogits, 250);
}
```

Call `scheduleProgressSync()` from the existing `saveState()` after local state has been updated. Send immediately after a correct final required answer and after reset. The exact helper names can differ, but keep the message format stable.

The page's message listener should handle `LOGITS_INIT`, restore `payload.progress` (or fresh state when it is `null`), set `logitsInitialized = true`, and then call `renderAll()`. Do not send a snapshot before initialization; otherwise a fresh page could overwrite the saved progress before it has been received.

## 8. What Logits needs to implement

Only one reusable Math lesson host and one learner-progress resource are required.

### When opening an asset

1. Resolve the asset's stable ID and entry page from the repository index.
2. Load the HTML page in the Math lesson iframe.
3. Receive `LOGITS_READY`.
4. Read the current learner's saved JSON for this asset.
5. Send `LOGITS_INIT` with that JSON, or `null` for a first visit.

### When receiving progress

1. Verify `event.source` is the currently open lesson iframe.
2. Verify the origin, channel, asset ID and asset version.
3. Save the received JSON under the signed-in learner + asset ID.
4. Debounce ordinary playground changes; save answer checks and completion promptly.
5. Update the Math asset card/track status from `completion.isSolved`.

Use the app's existing user/session and persistence system. If no progress endpoint exists, add one simple upsert operation for a learner-asset progress record. Conceptually:

```text
GET  /api/me/math-assets/{assetId}/progress
PUT  /api/me/math-assets/{assetId}/progress
```

The stored record can be as small as:

```text
learner_id
asset_id
asset_version
progress_json
is_solved
updated_at
completed_at
```

Do not add separate endpoints for every question. Do not make the asset page know the learner ID or authentication details.

## 9. Important boundaries

- **Do not redesign the generated page.** The bridge is an integration addition, not a visual redesign.
- **Do not split the lesson into more files just for Logits.** Keep the three working files together.
- **Do not create a separate `answers.json` for this page.** Its current local checking logic can stay in `app.js`; the JSON sent to Logits contains the learner's submitted answers and results.
- **Do not add a Python harness to a Math asset.** This page has no code-writing activity. Python execution belongs to `logits_microCode` when a learner is asked to write code.
- **Do not treat this as secure examination grading.** The current page checks answers in client-side JavaScript. This is suitable for ordinary formative Math learning and progress persistence. Logits records the page's result. Server-side answer verification is only needed later if the result must be tamper-resistant.
- **Do not let `localStorage` override Logits progress.** It can remain for standalone preview, but the host's saved state wins when embedded.
- **Do not make opening or exploring equal to solving.** Only checked, correct required answers count.

## 10. Instructions to the asset-generation agent

When asked to create an interactive Math lesson:

1. Build the lesson page normally using the approved template and design/playground rules. Keep `index.html`, `styles.css` and `app.js` self-contained and fully usable on their own.
2. Preserve the visual design and interaction quality. Do not build a generic page to satisfy the integration contract.
3. Give the asset a stable ID and version.
4. Give each answerable activity a stable ID and declare which question IDs are required for completion.
5. Keep the existing answer checking in the page. After each checked answer, record the submitted answer, correctness, attempt count and hints used. Keep an attempt history so wrong answers are not lost.
6. Add the small `logits.math.v1` bridge: announce ready, receive saved progress, restore the existing state, and send progress snapshots.
7. Calculate `isSolved` from the required activity IDs only. Clearly mark optional predictions/checks as optional.
8. Keep `localStorage` only as a standalone-preview fallback. In Logits, accept the host-provided state as authoritative.
9. Do not add a custom backend, auth flow, answer API, Python runner, or extra content schema. Logits handles saving and identity.
10. Test both modes: opening `index.html` directly, and opening it inside the Logits host with progress restoration.

**Acceptance test:** Open the asset in Logits, answer one question incorrectly, then correctly answer all required questions. Logits should receive a JSON snapshot containing the submitted answers and attempt history, mark the asset `Solved`, and store the snapshot. Close and reopen the same asset. The page should restore the solved answers, question states and completion banner without changing its design.
