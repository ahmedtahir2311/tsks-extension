# rrweb alpha.20 Upgrade + @rrweb/packer Compression — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Upgrade rrweb to alpha.20 across extension and dashboard, add @rrweb/packer compression to reduce instant replay payload sizes by 50-70%, while maintaining backward compatibility with existing uncompressed replays in S3.

**Architecture:** Extension compresses events at record time via `packFn: pack`. Dashboard detects format at fetch time and passes `unpackFn: unpack` to `Replayer` only for packed data. Backend is untouched — it's a URL pass-through. Deployment order: dashboard first (adds unpack support), then extension (starts producing packed data).

**Tech Stack:** rrweb 2.0.0-alpha.20, @rrweb/record 2.0.0-alpha.20, @rrweb/packer 2.0.0-alpha.20, TypeScript, Vite, React

**Design doc:** `docs/plans/2026-02-16-rrweb-upgrade-packer-compression-design.md`

**No test suites exist in either project.** Verification is done via build checks (`tsc && vite build`) and manual QA.

---

## Task 1: Dashboard — Upgrade rrweb and add @rrweb/packer

**Why first:** Dashboard must handle packed data before the extension starts producing it.

**Files:**
- Modify: `/Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-app/package.json`

**Step 1: Update package.json**

In `crosscheck-app/package.json`, make these dependency changes:

```json
// REMOVE these two lines:
"rrweb": "^2.0.0-alpha.4",
"rrweb-player": "^1.0.0-alpha.4"

// ADD these two lines:
"rrweb": "2.0.0-alpha.20",
"@rrweb/packer": "2.0.0-alpha.20"
```

Note: exact version pins (no `^`). `rrweb-player` is removed because the dashboard uses `Replayer` from `rrweb` directly, not the `rrweb-player` package.

**Step 2: Install dependencies**

Run from `crosscheck-app/`:
```bash
npm install
```

Expected: installs cleanly. `@rrweb/types` comes as a transitive dep of `rrweb`.

**Step 3: Verify TypeScript compiles**

Run from `crosscheck-app/`:
```bash
npx tsc -b --noEmit
```

Expected: no new type errors. The existing `import type { eventWithTime } from "@rrweb/types"` and `import { Replayer } from "rrweb"` should resolve correctly since `@rrweb/types` is a transitive dependency of `rrweb@2.0.0-alpha.20`.

If `@rrweb/types` fails to resolve, add it as an explicit dependency:
```bash
npm install @rrweb/types@2.0.0-alpha.20
```

**Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore(dashboard): upgrade rrweb to alpha.20, add @rrweb/packer"
```

---

## Task 2: Dashboard — Add backward-compatible unpack to RRWebPlayer

**Files:**
- Modify: `/Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-app/src/components/common/rrweb-player/index.tsx`

**Step 1: Add the packer import**

At line 10 (after the `@rrweb/types` import), add:

```typescript
import { unpack } from "@rrweb/packer";
```

**Step 2: Add format detection and conditional unpackFn**

In the `useEffect` that creates the Replayer (around line 157-193), modify the Replayer instantiation. Before the `new Replayer(events, {` call, add detection logic. Then pass `unpackFn` conditionally:

Change the Replayer creation block from:

```typescript
replayerRef.current = new Replayer(events, {
  root: containerRef.current,
  speed: 1,
  // ... existing options
});
```

To:

```typescript
// Detect packed vs raw format for backward compatibility
// Packed events are compressed strings, raw events are objects
const isPacked = events.length > 0 && typeof events[0] === "string";

replayerRef.current = new Replayer(events, {
  root: containerRef.current,
  speed: 1,
  maxSpeed: 360,
  loadTimeout: 0,
  skipInactive: false,
  showWarning: false,
  showDebug: false,
  blockClass: "rr-block",
  liveMode: false,
  insertStyleRules: [],
  triggerFocus: true,
  UNSAFE_replayCanvas: true,
  pauseAnimation: true,
  mouseTail: {
    duration: 500,
    lineCap: "round",
    lineWidth: 3,
    strokeStyle: "#1890ff",
  },
  useVirtualDom: true,
  ...(isPacked ? { unpackFn: unpack } : {}),
});
```

**Step 3: Verify build**

Run from `crosscheck-app/`:
```bash
npx tsc -b --noEmit && npx vite build
```

Expected: builds without errors. The `unpackFn` option is typed in rrweb alpha.20's `Replayer` config.

**Step 4: Commit**

```bash
git add src/components/common/rrweb-player/index.tsx
git commit -m "feat(dashboard): add backward-compatible rrweb packer decompression"
```

---

## Task 3: Extension — Upgrade rrweb, add @rrweb/record and @rrweb/packer

**Files:**
- Modify: `/Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension/package.json`

**Step 1: Update package.json**

In `crosscheck-extension/package.json`, make these dependency changes:

```json
// CHANGE these two lines:
"rrweb": "^2.0.0-alpha.16",
"rrweb-player": "^2.0.0-alpha.16",

// TO these exact pins + new packages:
"rrweb": "2.0.0-alpha.20",
"rrweb-player": "2.0.0-alpha.20",
"@rrweb/record": "2.0.0-alpha.20",
"@rrweb/packer": "2.0.0-alpha.20",
```

Note: `rrweb` is kept because `rrweb-player` depends on it. `rrweb-player` is kept because `replay.captured-ui.tsx` uses it for the in-extension preview. `@rrweb/record` is added for the lighter content script import.

**Step 2: Install dependencies**

Run from `crosscheck-extension/`:
```bash
yarn install
```

Expected: installs cleanly.

**Step 3: Verify TypeScript compiles**

Run from `crosscheck-extension/`:
```bash
npx tsc --noEmit
```

Expected: no new type errors.

**Step 4: Commit**

```bash
git add package.json yarn.lock
git commit -m "chore(extension): upgrade rrweb to alpha.20, add @rrweb/record and @rrweb/packer"
```

---

## Task 4: Extension — Switch content script to @rrweb/record with packFn

**Files:**
- Modify: `/Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension/src/content-scripts/content-script.ts`

**Step 1: Change the rrweb import**

Find the existing import (near top of file):

```typescript
import { record } from 'rrweb';
```

Replace with:

```typescript
import { record } from '@rrweb/record';
import { pack } from '@rrweb/packer';
```

**Step 2: Add packFn to the record() config**

In the `handleReplayRecording` function (around line 185-232), find the `record({` call and add `packFn: pack` to its config object. Add it after `sampling`:

```typescript
stopFunction = record({
  emit: (event) => {
    // ... existing emit logic unchanged
  },
  blockSelector: '#crosscheck-ext',
  maskInputOptions: {
    password: true,
  },
  recordCanvas: true,
  collectFonts: true,
  checkoutEveryNms: 30000,
  sampling: {
    mousemove: true,
    mouseInteraction: {
      MouseUp: false,
      MouseDown: false,
      Click: true,
      ContextMenu: false,
      DblClick: true,
      Focus: false,
      Blur: false,
      TouchStart: false,
      TouchEnd: false,
    },
    scroll: 150,
    input: 'last',
  },
  packFn: pack,
});
```

**Step 3: Verify build**

Run from `crosscheck-extension/`:
```bash
npx tsc --noEmit && npx vite build
```

Expected: builds without errors. The content script bundle should be smaller since `@rrweb/record` doesn't include replay code.

**Step 4: Commit**

```bash
git add src/content-scripts/content-script.ts
git commit -m "feat(extension): use @rrweb/record with packer compression for instant replay"
```

---

## Task 5: Extension — Add unpackFn to captured modal preview player

**Files:**
- Modify: `/Users/hassabaig/Documents/Work/Crosscheck/Codebase/crosscheck-extension/src/captured-modal/replay.captured-ui.tsx`

**Step 1: Add the packer import**

After the existing `rrweb-player` import (line 4), add:

```typescript
import { unpack } from '@rrweb/packer';
```

**Step 2: Add unpackFn to rrwebPlayer props**

In the `useEffect` that creates the rrwebPlayer instance (around line 24-59), find the `new rrwebPlayer({` call and add `unpackFn: unpack` to its `props`:

```typescript
rrwebPlayerInstance.current = new rrwebPlayer({
  target: playerRef.current,
  props: {
    events: JSON.parse(events),
    showController: false,
    mouseTail: false,
    autoPlay: false,
    UNSAFE_replayCanvas: true,
    unpackFn: unpack,
  },
});
```

This is always applied (no detection needed) because the extension preview always receives freshly recorded events, which are now always packed.

**Step 3: Verify build**

Run from `crosscheck-extension/`:
```bash
npx tsc --noEmit && npx vite build
```

Expected: builds without errors.

**Step 4: Commit**

```bash
git add src/captured-modal/replay.captured-ui.tsx
git commit -m "feat(extension): add packer decompression to instant replay preview player"
```

---

## Task 6: Manual QA Verification

No automated tests exist. Verify manually:

**Dashboard QA:**
1. Load an existing (old, uncompressed) instant replay check in the dashboard. Confirm it plays correctly — this validates backward compatibility.
2. Verify the RRWebPlayer controls work: play, pause, seek, fullscreen.
3. Load a public check link for an instant replay. Confirm it plays.

**Extension QA:**
1. Open the extension on any webpage. Start an instant replay recording. Wait 10-15 seconds, then stop.
2. In the captured modal preview, confirm the replay plays back correctly with the trimmer controls.
3. Submit the check. Open it in the dashboard. Confirm it plays.
4. Compare the S3 file size of the new check's `source.json` vs an old check's — the new one should be noticeably smaller.

**Edge cases:**
- Record a replay on a CSS-heavy page (e.g., the Crosscheck dashboard itself). Verify hover states and CSS render correctly in replay.
- Record a replay on a page with canvas elements. Verify canvas content replays.

**Step 1: Commit final state if any fixes were needed**

```bash
git add -A
git commit -m "fix: address QA findings from rrweb upgrade"
```

Only if fixes were needed. Otherwise skip.
