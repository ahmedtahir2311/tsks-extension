let recorder;
let micStream;
let tabStream;
let data = [];
let chunkIndex = 0;
let recordingId = null;

const mimeTypes = [
  // "video/webm;codecs=avc1",
  // "video/webm",
  "video/webm;codecs=vp8,opus",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm;codecs=h264",
];

const log = (...args) => {
  chrome.runtime.sendMessage({ type: 'log', data: args });
};
log('offscreen started');

// Test storage availability on startup
async function testStorageAvailability() {
  try {
    log('🧪 Testing Chrome storage availability via background script...');
    
    // Test write/read via background script
    const testKey = 'test_storage_' + Date.now();
    const testData = { test: true, timestamp: Date.now() };
    
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        action: "testStorage",
        key: testKey,
        data: testData
      }, (response) => {
        if (chrome.runtime.lastError) {
          log('❌ Chrome storage test failed:', chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
        } else if (response && response.success) {
          log('✅ Chrome storage is working correctly via background script');
          resolve();
        } else {
          log('❌ Background script storage test failed:', response);
          reject(new Error('Background script storage test failed'));
        }
      });
    });
    
  } catch (error) {
    log('❌ Chrome storage test failed:', error);
  }
}

// Run storage test on startup
testStorageAvailability();

// Message-based storage functions (offscreen documents can't access chrome.storage directly)
async function saveChunk(blob, recordingId, chunkIndex) {
  try {
    log(`🔄 Starting to save chunk ${chunkIndex} (${(blob.size / 1024 / 1024).toFixed(2)}MB)`);
    
    // Convert blob to base64 for storage
    const base64Data = await blobToBase64(blob);
    log(`✅ Blob converted to base64 (${base64Data.length} characters)`);
    
    const chunkData = {
      id: `${recordingId}_${chunkIndex}`,
      recordingId: recordingId,
      chunkIndex: chunkIndex,
      data: base64Data,
      timestamp: Date.now(),
      size: blob.size
    };
    
    // Send chunk to background script for storage
    const key = `chunk_${recordingId}_${chunkIndex}`;
    log(`💾 Sending chunk to background script for storage with key: ${key}`);
    
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        action: "saveChunk",
        key: key,
        data: chunkData
      }, (response) => {
        if (chrome.runtime.lastError) {
          log(`❌ Error sending chunk to background:`, chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
        } else if (response && response.success) {
          log(`✅ Chunk ${chunkIndex} successfully stored via background script`);
          resolve();
        } else {
          log(`❌ Background script failed to store chunk:`, response);
          reject(new Error('Background script failed to store chunk'));
        }
      });
    });
    
  } catch (error) {
    log(`❌ Error saving chunk ${chunkIndex}:`, error);
    return Promise.reject(error);
  }
}

// Helper function to convert blob to base64
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function mergeChunks(recordingId) {
  try {
    log(`🔄 Starting to merge chunks for recording: ${recordingId}`);
    
    // Request chunks from background script
    return new Promise((resolve, reject) => {
      log(`📤 Sending getChunks request to background script for recording: ${recordingId}`);
      
      chrome.runtime.sendMessage({
        action: "getChunks",
        recordingId: recordingId
      }, async (response) => {
        log(`📥 Received response from background script:`, response);
        
        if (chrome.runtime.lastError) {
          log(`❌ Error getting chunks from background:`, chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
          return;
        }
        
        if (!response || !response.success) {
          log(`❌ Background script failed to get chunks:`, response);
          reject(new Error('Background script failed to get chunks'));
          return;
        }
        
        try {
          const chunks = response.chunks;
          log(`📦 Found ${chunks.length} chunks to merge:`, chunks.map(c => ({ index: c.index, size: c.size })));
          
          if (chunks.length === 0) {
            log(`❌ No chunks found for recording: ${recordingId}`);
            throw new Error('No chunks found for recording');
          }
          
          // Sort chunks by index
          chunks.sort((a, b) => a.index - b.index);
          log(`📋 Chunks sorted by index:`, chunks.map(c => c.index));
          
          // Convert base64 data back to blobs
          const blobs = [];
          for (const chunk of chunks) {
            log(`🔄 Converting chunk ${chunk.index} from base64 to blob...`);
            const response = await fetch(chunk.data);
            const blob = await response.blob();
            blobs.push(blob);
            log(`✅ Converted chunk ${chunk.index} (${(chunk.size / 1024 / 1024).toFixed(2)}MB) back to blob`);
          }
          
          // Merge all blobs
          log(`🔗 Merging ${blobs.length} blobs into final video...`);
          const fullBlob = new Blob(blobs, { type: 'video/webm' });
          log(`🎬 Successfully merged ${blobs.length} chunks into ${(fullBlob.size / 1024 / 1024).toFixed(2)}MB video`);
          log(`🎬 Final blob type: ${fullBlob.type}, size: ${fullBlob.size} bytes`);
          
          resolve(fullBlob);
        } catch (error) {
          log(`❌ Error processing chunks:`, error);
          reject(error);
        }
      });
    });
    
  } catch (error) {
    log(`❌ Error merging chunks:`, error);
    throw error;
  }
}

async function clearChunks(recordingId) {
  try {
    log(`🧹 Clearing chunks for recording: ${recordingId}`);
    
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        action: "clearChunks",
        recordingId: recordingId
      }, (response) => {
        if (chrome.runtime.lastError) {
          log(`❌ Error clearing chunks:`, chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
        } else if (response && response.success) {
          log(`🗑️ Removed ${response.removedCount} chunks from storage`);
          resolve();
        } else {
          log(`❌ Background script failed to clear chunks:`, response);
          reject(new Error('Background script failed to clear chunks'));
        }
      });
    });
    
  } catch (error) {
    log(`❌ Error clearing chunks:`, error);
    return Promise.reject(error);
  }
}

// Function to inspect Chrome storage data (for debugging)
async function inspectChromeStorage() {
  try {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        action: "inspectStorage"
      }, (response) => {
        if (chrome.runtime.lastError) {
          log("❌ Error inspecting storage:", chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
        } else if (response && response.success) {
          const chunks = response.chunks;
          log("📊 Chrome Storage Contents:", chunks);
          log(`📈 Total chunks: ${chunks.length}`);
          
          // Group by recording ID
          const recordings = {};
          chunks.forEach(chunk => {
            if (!recordings[chunk.recordingId]) {
              recordings[chunk.recordingId] = [];
            }
            recordings[chunk.recordingId].push(chunk);
          });
          
          log("🎬 Recordings:", Object.keys(recordings).map(id => ({
            recordingId: id,
            chunkCount: recordings[id].length,
            totalSize: (recordings[id].reduce((sum, chunk) => sum + chunk.size, 0) / (1024 * 1024)).toFixed(2) + 'MB'
          })));
          
          resolve(chunks);
        } else {
          log("❌ Background script failed to inspect storage:", response);
          reject(new Error('Background script failed to inspect storage'));
        }
      });
    });
  } catch (error) {
    log("❌ Error inspecting storage:", error);
    throw error;
  }
}

const audioBitsPerSecond = 96000;
const videoBitsPerSecond = 2500000;

// Chunking configuration
const CHUNK_INTERVAL_SECONDS = 10; // Time interval in seconds for each chunk
const CHUNK_INTERVAL_MS = CHUNK_INTERVAL_SECONDS * 1000; // Convert to milliseconds

// const audioBitsPerSecond = 32000;  // 32 kbps (low but understandable)
// const videoBitsPerSecond = 500000; // 500 kbps (low but viewable)

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.target === "offscreen") {
    switch (message.type) {
      case "start-recording":
        startRecording(message.data, message.enableAudio, message.activeTabId);
        break;
      case "stop-recording":
        stopRecording();
        sendResponse({ status: "stopped" });
        return true;
      case "discard-recording":
        discardRecording();
        sendResponse({ status: "discarded" });
        return true;
      case "toggle-recording":
        togglePauseRecording();
        sendResponse({ status: recorder.state });
        return true;
      case "start-desktop-recording":
        startDesktopRecording(message.data, message.enableAudio);
        break;
      case "toggle-audio-mic":
        toggleAudio();
        sendResponse({ status: recorder });
        return true;
      case "copy-to-clipboard":
        copyToClipboard(message.data);
        sendResponse({ msg: "link copied to Clipboard" });
        return true;
      case "inspect-storage":
        inspectChromeStorage().then(data => {
          sendResponse({ data: data });
        }).catch(error => {
          sendResponse({ error: error.message });
        });
        return true;
      case "test-storage":
        testStorageAvailability().then(() => {
          sendResponse({ status: "test completed" });
        }).catch(error => {
          sendResponse({ error: error.message });
        });
        return true;
      case "get-storage-quota":
        chrome.runtime.sendMessage({
          action: "getStorageQuota"
        }, (response) => {
          if (chrome.runtime.lastError) {
            sendResponse({ error: chrome.runtime.lastError.message });
          } else {
            sendResponse(response);
          }
        });
        return true;

      case "debug-chunks":
        try {
          const chunkInfo = debugChunks();
          sendResponse({
            success: true,
            chunks: chunkInfo
          });
        } catch (error) {
          sendResponse({
            success: false,
            error: error.message
          });
        }
        return true;
      case "cleanup-storage":
        chrome.runtime.sendMessage({
          action: "cleanupStorage"
        }, (response) => {
          if (chrome.runtime.lastError) {
            sendResponse({ error: chrome.runtime.lastError.message });
          } else {
            sendResponse(response);
          }
        });
        return true;
      default:
        return true;
    }
  }
});

async function startRecording(streamId, enableAudio, activeTabId) {
  if (recorder?.state === "recording") {
    // No action will be perfomred in this case as recording is already in progress
    return;
  }

  // Generate unique recording ID
  recordingId = `recording_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  chunkIndex = 0;

  tabStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      mandatory: {
        chromeMediaSource: "tab",
        chromeMediaSourceId: streamId,
      },
    },
    video: {
      mandatory: {
        chromeMediaSource: "tab",
        chromeMediaSourceId: streamId,
      },
    },
  });
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (error) {
    console.warn("Microphone access was not granted.");
  }

  // Combine the streams if micStream was acquired

  const media = micStream
    ? combineAudioStreams(tabStream, micStream)
    : tabStream;

  // Continue to play the captured audio to the user.
  const output = new AudioContext();
  const source = output.createMediaStreamSource(tabStream);
  source.connect(output.destination);

  let mimeType = mimeTypes.find((mimeType) =>
    MediaRecorder.isTypeSupported(mimeType)
  );

  recorder = new MediaRecorder(media, {
    mimeType,
    audioBitsPerSecond: audioBitsPerSecond,
    videoBitsPerSecond: videoBitsPerSecond,
  });

  if (!enableAudio) {
    recorder.stream.getAudioTracks().forEach((t) => (t.enabled = false));
  }
  
  // Use chunked storage instead of memory array
  recorder.ondataavailable = async (event) => {
    const timestamp = new Date().toLocaleTimeString();
    log(`🎬 [${timestamp}] ondataavailable triggered - chunkIndex: ${chunkIndex}, recordingId: ${recordingId}`);
    
    if (event.data && event.data.size > 0) {
      const chunkSizeMB = (event.data.size / (1024 * 1024)).toFixed(2);
      log(`🎬 [${timestamp}] Storing chunk ${chunkIndex} in memory - Size: ${chunkSizeMB}MB - Recording: ${recordingId}`);
      
      // Store chunk in memory array for proper video creation
      data.push(event.data);
      chunkIndex++;
      
      log(`✅ [${timestamp}] Chunk ${chunkIndex - 1} stored in memory (${data.length} total chunks)`);
    } else {
      log(`⚠️ [${timestamp}] Empty chunk received at index ${chunkIndex} - data:`, event.data);
    }
  };
  
  recorder.onstop = async () => {
    const timestamp = new Date().toLocaleTimeString();
    log(`🛑 [${timestamp}] onstop triggered for recording: ${recordingId}`);
    
    try {
      log(`🔄 [${timestamp}] Creating video from ${data.length} chunks in memory`);
      
      // Create video directly from memory chunks (proper WebM merging)
      const fullBlob = new Blob(data, { type: 'video/webm' });
      log(`✅ [${timestamp}] Successfully created video blob: ${(fullBlob.size / 1024 / 1024).toFixed(2)}MB`);
      
      // Convert blob to data URL
      log(`🔄 [${timestamp}] Converting blob to base64 data URL...`);
      const reader = new FileReader();
      reader.readAsDataURL(fullBlob);
      
      reader.onloadend = () => {
        const base64data = reader.result;
        log(`✅ [${timestamp}] Blob converted to base64 (${(base64data.length / 1024 / 1024).toFixed(2)}MB)`);
        log(`📤 [${timestamp}] Sending video data to background script with action: saveVideoForTab`);
        
        // Log video data details
        log(`📹 [${timestamp}] Video data details:`, {
          hasData: !!base64data,
          dataLength: base64data?.length,
          dataType: typeof base64data,
          dataStart: base64data?.substring(0, 50),
          dataEnd: base64data?.substring(base64data?.length - 50),
          isDataURL: base64data?.startsWith('data:video/')
        });
        
        chrome.runtime.sendMessage({
          action: "saveVideoForTab",
          data: base64data,
        }, (response) => {
          log(`📥 [${timestamp}] Received response from background script:`, response);
          
          if (chrome.runtime.lastError) {
            log(`❌ [${timestamp}] Error sending video data:`, chrome.runtime.lastError);
          } else {
            log(`✅ [${timestamp}] Video data sent successfully, response:`, response);
            log(`🎉 [${timestamp}] Modal should now be triggered!`);
          }
        });
      };
      
      reader.onerror = (error) => {
        log(`❌ [${timestamp}] Error reading blob:`, error);
      };
      
    } catch (error) {
      log(`❌ [${timestamp}] Error creating video:`, error);
      log(`❌ [${timestamp}] Error details:`, {
        message: error.message,
        stack: error.stack,
        recordingId: recordingId
      });
    }

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
    chunkIndex = 0;
    recordingId = null;
    log(`🧹 [${timestamp}] State cleared for next recording`);
  };

  log(`📤 Sending recordingStarted message to background script`);
  chrome.runtime.sendMessage({
    action: "recordingStarted",
    mode: "currentTab",
    enableAudio: enableAudio,
    activeTabId: activeTabId,
  }, (response) => {
    if (chrome.runtime.lastError) {
      log(`❌ Error sending recordingStarted:`, chrome.runtime.lastError);
    } else {
      log(`✅ recordingStarted sent successfully, response:`, response);
    }
  });

  await new Promise((res) => {
    setTimeout(res, 1000);
  });

  // Start recording with configurable time interval
  recorder.start(CHUNK_INTERVAL_MS);

  window.location.hash = "recording";
  return "";
}

async function startDesktopRecording(streamId, enableAudio) {
  if (recorder?.state === "recording") {
    // No action will be perfomred in this case as recording is already in progress
    return;
  }

  // Generate unique recording ID
  recordingId = `recording_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  chunkIndex = 0;

  let mimeType = mimeTypes.find((mimeType) =>
    MediaRecorder.isTypeSupported(mimeType)
  );
  tabStream = await navigator.mediaDevices.getDisplayMedia({
    audio: true,
    video: true,
  });

  try {
    // Attempt to get microphone audio
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    console.warn("Microphone access was not granted.");
  }

  // Combine the streams if micStream was acquired
  const media = micStream
    ? combineAudioStreams(tabStream, micStream)
    : tabStream;

  // Start recording.
  recorder = new MediaRecorder(media, { mimeType });
  if (!enableAudio)
    recorder.stream.getAudioTracks().forEach((t) => (t.enabled = false));
  
  // Use chunked storage instead of memory array
  recorder.ondataavailable = async (event) => {
    const timestamp = new Date().toLocaleTimeString();
    log(`🎬 [${timestamp}] ondataavailable triggered - chunkIndex: ${chunkIndex}, recordingId: ${recordingId}`);
    
    if (event.data && event.data.size > 0) {
      const chunkSizeMB = (event.data.size / (1024 * 1024)).toFixed(2);
      log(`🎬 [${timestamp}] Storing chunk ${chunkIndex} in memory - Size: ${chunkSizeMB}MB - Recording: ${recordingId}`);
      
      // Store chunk in memory array for proper video creation
      data.push(event.data);
      chunkIndex++;
      
      log(`✅ [${timestamp}] Chunk ${chunkIndex - 1} stored in memory (${data.length} total chunks)`);
    } else {
      log(`⚠️ [${timestamp}] Empty chunk received at index ${chunkIndex} - data:`, event.data);
    }
  };
  
  recorder.onstop = async () => {
    try {
      log(`🔄 Creating video from ${data.length} chunks in memory for desktop recording`);
      
      // Create video directly from memory chunks (proper WebM merging)
      const fullBlob = new Blob(data, { type: 'video/webm' });
      log(`✅ Successfully created desktop video blob: ${(fullBlob.size / 1024 / 1024).toFixed(2)}MB`);
      
      // Convert blob to data URL
      const reader = new FileReader();
      reader.readAsDataURL(fullBlob);
      reader.onloadend = () => {
        const base64data = reader.result;
        chrome.runtime.sendMessage({
          action: "saveVideo",
          data: base64data,
        });
      };
    } catch (error) {
      console.error("Error creating video:", error);
    }

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
    chunkIndex = 0;
    recordingId = null;
  };
  chrome.runtime.sendMessage({
    action: "recordingStarted",
    mode: "fullScreen",
    enableAudio: enableAudio,
  });
  
  // Start recording with configurable time interval
  recorder.start(CHUNK_INTERVAL_MS);

  window.location.hash = "recording";
  return "";
}

async function stopRecording() {
  try {
    log(`🛑 Stopping recording: ${recordingId}`);
    
    if (!recorder) {
      log("⚠️ No recorder found to stop");
      return "";
    }
    
    if (recorder.state !== "recording") {
      log(`⚠️ Recorder is not recording, current state: ${recorder.state}`);
    }
    
    // Stop the recorder
    recorder.stop();
    log("✅ Recorder stop() called");

    // Stopping the tracks makes sure the recording icon in the tab is removed.
    if (recorder.stream) {
      recorder.stream.getTracks().forEach((t) => t.stop());
      log("✅ Recorder stream tracks stopped");
    }
    
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      log("✅ Microphone stream tracks stopped");
    }

    if (tabStream) {
      tabStream.getTracks().forEach((t) => t.stop());
      log("✅ Tab stream tracks stopped");
    }
    
    // Update current state in URL
    window.location.hash = "";
    log("✅ Recording stopped successfully");
    
    return "";
  } catch (error) {
    log("❌ Error stopping recording:", error);
    return "";
  }
}

async function discardRecording() {
  // Clean up any stored chunks before stopping
  if (recordingId) {
    try {
      await clearChunks(recordingId);
      log("Cleared chunks for discarded recording:", recordingId);
    } catch (error) {
      console.error("Error clearing chunks:", error);
    }
  }
  
  recorder.onstop = () => {
    chrome.runtime.sendMessage({
      action: "discardVideo",
    });
  };
  // Send a message to the content script
  recorder.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder.stream.getTracks().forEach((t) => t.stop());
  if (micStream) micStream.getTracks().forEach((t) => t.stop());

  tabStream.getTracks().forEach((t) => t.stop());
  
  // Reset state
  recorder = undefined;
  data = [];
  chunkIndex = 0;
  recordingId = null;
  
  // Update current state in URL
  window.location.hash = "";
}

async function togglePauseRecording() {
  if (!recorder) {
    // No action will be performed
    return;
  }
  if (recorder?.state === "recording") {
    recorder.pause();
  } else if (recorder?.state === "paused") {
    recorder.resume();
  } else {
    console.warn(
      "Recorder is not recording. Current state: " + recorder?.state
    );
  }
}

function combineAudioStreams(tabStream, micStream) {
  const context = new AudioContext();
  const destination = context.createMediaStreamDestination();

  // Add audio tracks to the destination.
  tabStream.getAudioTracks().forEach((track) => {
    const source = context.createMediaStreamSource(new MediaStream([track]));
    source.connect(destination);
  });
  micStream.getAudioTracks().forEach((track) => {
    const source = context.createMediaStreamSource(new MediaStream([track]));
    source.connect(destination);
  });

  // Create a new stream that includes the video tracks from the tab stream and the combined audio tracks.
  const combinedStream = new MediaStream([
    ...tabStream.getVideoTracks(),
    ...destination.stream.getTracks(),
  ]);

  return combinedStream;
}

function toggleAudio() {
  recorder.stream.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
}

const copyToClipboard = (link) => {
  const textarea = document.createElement("textarea");
  textarea.value = link;

  // Style the text area to be invisible
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.width = "2em";
  textarea.style.height = "2em";
  textarea.style.padding = "0";
  textarea.style.border = "none";
  textarea.style.outline = "none";
  textarea.style.boxShadow = "none";
  textarea.style.background = "transparent";

  // Append the text area to the document body
  document.body.appendChild(textarea);

  // Focus and select the text area
  textarea.focus();
  textarea.select();
  try {
    // Use the Clipboard API to copy the text
    document.execCommand("copy");
  } catch (err) {
    console.error("Error copying text to clipboard:", err);
  }

  // Remove the text area from the document
  document.body.removeChild(textarea);

  return true; // Keep the message channel open for the sendResponse callback
};

// Debug helper for testing
function debugRecording() {
  return {
    recordingId,
    chunkIndex,
    recorder: recorder ? {
      state: recorder.state,
      mimeType: recorder.mimeType
    } : null,
    data: data.length,
    isRecording: recorder?.state === 'recording'
  };
}

// Debug helper to inspect chunks in memory
function debugChunks() {
  const chunkInfo = data.map((chunk, index) => ({
    index: index,
    size: chunk.size,
    type: chunk.type,
    sizeMB: (chunk.size / (1024 * 1024)).toFixed(2)
  }));
  
  return {
    totalChunks: data.length,
    totalSize: data.reduce((sum, chunk) => sum + chunk.size, 0),
    totalSizeMB: (data.reduce((sum, chunk) => sum + chunk.size, 0) / (1024 * 1024)).toFixed(2),
    chunks: chunkInfo,
    recordingId: recordingId,
    chunkIndex: chunkIndex
  };
}

// Make debug functions available globally
window.debugRecording = debugRecording;
window.debugChunks = debugChunks;
