# Video Display via Iframe (Similar to bubble.html)

## Overview

This document describes the iframe-based video display architecture, similar to how `bubble.html` displays the camera feed.

## Architecture Flow

```
offscreen.js → Service Worker (reconstructs blob & creates stream URL) 
              → Message to Injected UI → iframe (video-bubble.html) → Video displays
```

## Key Components

### 1. Service Worker (`src/background/services/screen-recording/common.recording.ts`)

Receives chunks from offscreen, reconstructs the video blob, creates a stream URL, and sends it to the injected UI:

```typescript
// Reconstruct video blob and create stream URL
const allChunks = receivedChunks.filter(Boolean);
// ... decode and merge chunks ...
const blob = new Blob([merged], { type: 'video/webm' });
const streamUrl = URL.createObjectURL(blob);

// Send stream URL to injected UI
chrome.tabs.sendMessage(initiatorTabId, {
  action: "videoStreamReady",
  streamUrl: streamUrl,
  total: request.total
});
```

### 2. Injected UI Hook (`src/hooks/use-captured.ts`)

Listens for the stream URL from the service worker:

```typescript
const handleMessage = (request) => {
  if (request.action === "videoStreamReady") {
    setCaptured((prev) => ({ ...prev, source: request.streamUrl }));
  }
};
```

### 3. Video Component (`src/injected-ui/captured-modal/video.captured-ui.tsx`)

Displays video in an iframe (similar to how `bubble.html` displays camera feed):

```tsx
const videoBubbleSrc = `chrome-extension://${extensionId}/video-bubble.html`;

// In render:
<iframe
  ref={iframeRef}
  src={videoBubbleSrc}
  style={{ width: "100%", height: "100%", border: "none" }}
/>

// Send video URL to iframe when ready
iframeRef.current.contentWindow.postMessage({
  target: "video-bubble",
  type: "load-video",
  streamUrl: videoUrl
}, "*");
```

### 4. Video Bubble (`public/video-bubble.html` & `public/video-bubble.js`)

The iframe that displays the video (similar to `bubble.html` for camera):

**video-bubble.html:**
```html
<video id="video-stream" controls preload="metadata"></video>
<script src="video-bubble.js"></script>
```

**video-bubble.js:**
```javascript
// Listen for messages from parent window
window.addEventListener("message", (event) => {
  if (event.data.target === "video-bubble") {
    switch (event.data.type) {
      case "load-video":
        loadVideo(event.data.streamUrl);
        break;
      case "play":
        video.play();
        break;
      case "pause":
        video.pause();
        break;
      case "update-time":
        video.currentTime = event.data.time;
        break;
    }
  }
});

// Send updates to parent
video.addEventListener("timeupdate", () => {
  window.parent.postMessage({
    type: "video-time-update",
    currentTime: video.currentTime,
    duration: video.duration
  }, "*");
});
```

## Communication Flow

### Parent → Iframe (postMessage)
- **load-video**: Send video URL to iframe
- **play**: Play the video
- **pause**: Pause the video
- **update-time**: Seek to specific time

### Iframe → Parent (postMessage)
- **video-ready**: Video metadata loaded (sent to Chrome runtime)
- **video-time-update**: Current playback time
- **video-play**: Video started playing
- **video-pause**: Video paused
- **video-ended**: Video finished playing

## Similarity to bubble.html

| Aspect | bubble.html (Camera) | video-bubble.html (Recording) |
|--------|---------------------|------------------------------|
| Display | Camera feed via getUserMedia | Recorded video via blob URL |
| Container | Iframe | Iframe |
| Communication | postMessage | postMessage |
| Location | `public/bubble.html` | `public/video-bubble.html` |
| Script | `public/bubble.js` | `public/video-bubble.js` |

## Manifest Configuration

Both bubble.html and video-bubble.html are configured in `manifest.json`:

```json
"web_accessible_resources": [
  {
    "resources": ["bubble.html"],
    "matches": ["<all_urls>"]
  },
  {
    "resources": ["video-bubble.html"],
    "matches": ["<all_urls>"]
  }
]
```

## Benefits

1. **Consistent Architecture**: Same iframe approach for camera and video
2. **Isolation**: Video rendering is isolated in its own context
3. **Security**: Similar security model to camera bubble
4. **Maintainability**: Clear separation of concerns
5. **Performance**: No Redux overhead for video chunks

## Files Modified/Created

### New Files
1. `public/video-bubble.html` - Iframe HTML for video display
2. `public/video-bubble.js` - Iframe script for video handling
3. `IFRAME_VIDEO_ARCHITECTURE.md` - This documentation

### Modified Files
1. `manifest.json` - Added video-bubble.html to web_accessible_resources
2. `src/injected-ui/captured-modal/video.captured-ui.tsx` - Updated to use iframe
3. `src/background/services/screen-recording/common.recording.ts` - Reconstructs blob and sends stream URL
4. `src/hooks/use-captured.ts` - Listens for stream URL

## Testing

1. Start a screen recording
2. Check console for:
   - `[saveVideoForTab] Reconstructing video from X chunks`
   - `[saveVideoForTab] Video stream URL created`
   - `[video-bubble] Received message: load-video`
   - `[video-bubble] Loading video: blob:...`
   - `[video-bubble] Video metadata loaded`
3. Verify video plays in iframe
4. Test trimming functionality
5. Test play/pause controls

## Rollback

The previous blob URL approach is commented out in:
- `src/hooks/use-captured.ts`
- `src/background/services/screen-recording/common.recording.ts`

Uncomment those sections to revert.

