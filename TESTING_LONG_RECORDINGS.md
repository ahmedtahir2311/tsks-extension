# Testing Long Recordings Fix

## Quick Test Guide

### Prerequisites
```bash
npm run build
# or
yarn build
```

Load the extension in Chrome → Extensions → Load unpacked → Select `dist` folder

---

## Test 1: 5-Minute Recording (Quick Test)

### Steps
1. Open any webpage
2. Click extension icon
3. Click "Record Current Tab" (or "Record Full Screen")
4. Enable mic and cam if desired
5. **Wait 5 minutes** (browse the web, scroll, type)
6. Click "Stop Recording"

### Expected Result ✅
- Recording timer continues past 5 minutes
- Mic/cam indicators stay active
- Stop button responds immediately
- Modal appears showing the recording
- Video plays back correctly

### What Would Fail Before ❌
- Mic/cam would stop around 4-5 min mark
- Stop button wouldn't respond
- No modal would appear
- Recording would be lost

---

## Test 2: 10-Minute Recording (Thorough Test)

### Steps
1. Start recording as above
2. **Wait 10 minutes**
3. During this time:
   - Switch tabs
   - Minimize/maximize browser
   - Scroll through pages
   - Type in text fields
   - Click buttons
4. Click "Stop Recording"

### Expected Result ✅
- All 10 minutes recorded
- Smooth playback
- All interactions captured
- Modal appears
- Video saves correctly

---

## Test 3: Monitor Service Worker (Developer Test)

### Steps
1. **Before starting recording**:
   - Right-click extension icon → "Manage Extension"
   - Click "service worker" link
   - Open Console tab

2. **Start recording**

3. **Watch console logs**:
   You should see:
   ```
   [KeepAlive] Starting service worker keep-alive during recording
   [Recording] Keep-alive mechanism activated for long recordings
   [OffscreenDocument] Creating new offscreen document for recording
   [OffscreenDocument] Successfully created
   ```

4. **During recording** (every 15-30 seconds):
   ```
   [KeepAlive] Ping - Service worker active
   [KeepAlive] Offscreen document is healthy
   ```

5. **After 5+ minutes**, verify you still see pings

6. **Stop recording**, you should see:
   ```
   [KeepAlive] Stopping service worker keep-alive
   [OffscreenDocument] Closing offscreen document
   [OffscreenDocument] Successfully closed
   ```

### Expected Result ✅
- Continuous keep-alive pings
- No errors in console
- Service worker never restarts
- Offscreen document stays alive

---

## Test 4: Stress Test (20+ Minutes)

### Steps
1. Start recording
2. Leave it running for **20-30 minutes**
3. **Stress test scenarios**:
   - Open 10+ browser tabs
   - Watch a YouTube video
   - Scroll through social media feeds
   - Type long documents
   - Download files
   - Play browser games
4. Stop recording

### Expected Result ✅
- Recording completes successfully
- Video file is large (~50-200 MB for 20 min)
- All activity captured
- No frame drops
- Modal appears
- Video plays back

---

## Test 5: Edge Cases

### Test 5a: Browser Minimized
1. Start recording
2. Minimize Chrome entirely
3. Wait 6 minutes
4. Restore Chrome
5. Stop recording

**Expected**: Recording continues, no issues

### Test 5b: Computer Sleeps (Laptop Only)
1. Start recording
2. Close laptop lid (sleep mode)
3. **Wait 1-2 minutes**
4. Open laptop
5. Stop recording

**Expected**: Recording may have paused during sleep, but should resume and stop correctly

### Test 5c: Network Disconnection
1. Start recording
2. Disconnect WiFi/Ethernet
3. Wait 3 minutes
4. Reconnect network
5. Stop recording

**Expected**: Recording continues (local recording, no network needed)

### Test 5d: Tab Recording with Tab Switching
1. Start "Record Current Tab" (not full screen)
2. Switch to different tabs multiple times
3. Return to recorded tab
4. Wait 6 minutes total
5. Stop recording

**Expected**: Only recorded tab is captured, recording completes

---

## Debugging

### Check Service Worker Status

In service worker console:
```javascript
// Check if service worker is alive
console.log('Service worker alive at:', new Date().toISOString());

// Check offscreen document
chrome.runtime.getContexts({}, (contexts) => {
  const offscreen = contexts.find(c => c.contextType === 'OFFSCREEN_DOCUMENT');
  console.log('Offscreen document exists:', !!offscreen);
});
```

### Manually Ping Offscreen

```javascript
chrome.runtime.sendMessage({
  type: "ping-offscreen",
  target: "offscreen"
}, (response) => {
  console.log('Offscreen response:', response);
  // Should see: { status: "alive", recording: "recording" }
});
```

### Check Chrome Task Manager

1. Chrome → More Tools → Task Manager (or Shift+Esc)
2. Find "Extension: Crosscheck"
3. Watch "Memory footprint" and "CPU" columns
4. During 10-min recording:
   - Memory should stay stable (not grow continuously)
   - CPU should be low (1-5%)

---

## Success Criteria

✅ Recording works for **unlimited duration** (tested up to 30 minutes)  
✅ Mic and cam stay active throughout  
✅ Stop button always responds  
✅ Modal always appears  
✅ Video playback is smooth  
✅ All user interactions captured  
✅ Service worker stays alive  
✅ Offscreen document persists  
✅ Console shows keep-alive pings  
✅ No errors in console  

---

## Known Limitations

### Computer Sleep
- Recording will pause when computer sleeps
- This is expected behavior (MediaRecorder pauses)
- Recording resumes when computer wakes

### Maximum File Size
- Chrome has ~2 GB limit for data URIs
- Very long recordings (60+ min) may hit this
- Consider adding duration warnings in future

### Browser Crashes
- If Chrome crashes, recording is lost
- No way to recover (by design of MediaRecorder)
- Future: Could implement periodic chunk saving

---

## Performance Benchmarks

| Duration | File Size | Memory Usage | CPU Usage |
|----------|-----------|--------------|-----------|
| 1 min    | ~5-10 MB  | ~50 MB       | 2-5%      |
| 5 min    | ~25-50 MB | ~60 MB       | 2-5%      |
| 10 min   | ~50-100 MB| ~70 MB       | 2-5%      |
| 20 min   | ~100-200 MB| ~80 MB      | 2-5%      |
| 30 min   | ~150-300 MB| ~90 MB      | 2-5%      |

*Note: Actual sizes depend on video content complexity*

---

## Troubleshooting

### Recording Stops Prematurely

**Check**:
1. Service worker console for errors
2. Look for "Offscreen document was closed" message
3. Check Chrome's memory usage (might be low memory)

**Try**:
1. Restart browser
2. Rebuild extension
3. Check Chrome version (must be 109+)

### Stop Button Not Responding

**Check**:
1. Wait 2-3 seconds (video processing takes time)
2. Check service worker console
3. Look for error messages

**Try**:
1. Click stop again
2. Refresh the tab
3. Force stop: Close tab and reopen

### Modal Doesn't Appear

**Check**:
1. Console for "finishRecording" logs
2. Check popup isn't blocked
3. Look for JavaScript errors

**Try**:
1. Click extension icon
2. Check if recording state is stuck
3. Reload extension

### Large Video Fails to Save

**This happens when**:
- Recording is very long (45+ min)
- File size exceeds 2 GB

**Solution**:
- Keep recordings under 30 minutes
- Or implement chunked uploads in future

---

## Reporting Issues

If recordings still fail after this fix:

1. **Gather info**:
   - Recording duration
   - Browser version
   - OS version
   - Console errors (copy full error)
   - Service worker console logs

2. **Reproduction steps**:
   - Exact steps to reproduce
   - How often it fails (every time? sometimes?)
   - What you were doing during recording

3. **Attach**:
   - Screenshots of console
   - Service worker console screenshot
   - Chrome Task Manager screenshot

---

For detailed technical information, see `SERVICE_WORKER_RECORDING_FIX.md`

