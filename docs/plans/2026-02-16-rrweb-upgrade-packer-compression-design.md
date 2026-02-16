# rrweb alpha.20 Upgrade + @rrweb/packer Compression

**Date:** 2026-02-16
**Scope:** crosscheck-extension, crosscheck-app (dashboard)
**Backend changes:** None

## Problem

1. The extension uses `rrweb@^2.0.0-alpha.16` (resolves to alpha.18) and imports the full `rrweb` package in the content script, bundling replay code that is never used.
2. The dashboard uses `rrweb@^2.0.0-alpha.4` — 16 alpha versions behind. Replay accuracy for CSS, hover states, video/audio, and Shadow DOM is degraded.
3. Instant replay data is uploaded to S3 as uncompressed JSON. Replay payloads can be several MB. No compression is applied at any stage.

## Solution

- Pin both repos to `rrweb@2.0.0-alpha.20` (latest published alpha).
- Extension: use `@rrweb/record` (record-only bundle) instead of full `rrweb` in content script. Use `@rrweb/packer`'s `pack` to compress events at record time.
- Dashboard: use `@rrweb/packer`'s `unpack` during replay. Auto-detect packed vs raw format for backward compatibility with existing S3 data.

## Affected Files

### Extension (`crosscheck-extension`)

| File | Change |
|------|--------|
| `package.json` | Pin `rrweb` to `2.0.0-alpha.20`, add `@rrweb/record` and `@rrweb/packer` at `2.0.0-alpha.20` |
| `src/content-scripts/content-script.ts` | Change `import { record } from 'rrweb'` to `import { record } from '@rrweb/record'`. Add `import { pack } from '@rrweb/packer'`. Add `packFn: pack` to `record()` config. |
| `src/captured-modal/replay.captured-ui.tsx` | Add `import { unpack } from '@rrweb/packer'`. Add `unpackFn: unpack` to `rrwebPlayer` props. |

### Dashboard (`crosscheck-app`)

| File | Change |
|------|--------|
| `package.json` | Pin `rrweb` to `2.0.0-alpha.20`. Remove `rrweb-player` (unused). Add `@rrweb/packer` at `2.0.0-alpha.20`. |
| `src/components/common/rrweb-player/index.tsx` | Add `import { unpack } from '@rrweb/packer'`. Detect packed events (`typeof events[0] === 'string'`). Pass `unpackFn: unpack` to `Replayer` only when packed. |

### Backend

No changes. The backend generates S3 signed URLs and stores the resulting URL in `Check.source`. It never reads or processes the replay JSON content.

## Data Format

**Old replays (uncompressed):** Array of event objects.
```json
[{"type": 4, "data": {...}, "timestamp": 1234567890}, ...]
```

**New replays (packed):** Array of compressed strings.
```json
["eJxLzs8tyC...", "eJxLzUlN...", ...]
```

Detection: `typeof events[0] === 'string'` → packed. `typeof events[0] === 'object'` → raw.

## Backward Compatibility

- Old uncompressed replays in S3 continue to work. The dashboard detects format and only applies `unpackFn` when events are packed strings.
- The S3 key structure, content type (`application/json`), upload flow, and signed URL generation are all unchanged.
- The extension preview player (`replay.captured-ui.tsx`) always receives packed events (from Redux state after recording), so it always uses `unpackFn`.

## Compression Benefit

`@rrweb/packer` uses fflate (a fast, lightweight zlib implementation). Per-event compression typically achieves 50-70% size reduction on replay JSON payloads. A 5MB replay becomes ~1.5-2.5MB.

## Risk Assessment

| Risk | Mitigation |
|------|------------|
| alpha.4 → alpha.20 Replayer behavior changes on dashboard | Visual QA on existing replays after upgrade. The Replayer constructor options we use are stable across versions. |
| `@rrweb/record` missing API surface vs full `rrweb` | Extension only uses `record()` from rrweb in content script. `@rrweb/record` exports exactly this. |
| Packed events increase Redux state serialization overhead | Packed events are strings (smaller than objects). If anything, Redux memory usage decreases. |
| `rrweb-player` (extension preview) compatibility with alpha.20 | Pin `rrweb-player` to `2.0.0-alpha.20` as well. The `unpackFn` prop is supported. |

## Deployment Order

No strict ordering required. The changes are independent:
- Dashboard can deploy first (adds unpack detection, handles both formats).
- Extension can deploy first (starts uploading packed data; dashboard without unpack would fail to play new replays).

**Recommended:** Deploy dashboard first, then extension. This ensures the dashboard can handle packed data before any packed data exists.
