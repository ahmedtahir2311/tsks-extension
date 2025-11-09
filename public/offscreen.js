let recorder;
let micStream;
let tabStream;

// IndexedDB configuration
const DB_NAME = 'VideoRecordingDB';
const DB_VERSION = 1;
const STORE_NAME = 'videoChunks';
let db;

const mimeTypes = [
  // "video/webm;codecs=avc1",
  // "video/webm",
  'video/webm;codecs=vp8,opus',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm;codecs=h264',
];

const audioBitsPerSecond = 96000;
const videoBitsPerSecond = 2500000;

// const audioBitsPerSecond = 32000;  // 32 kbps (low but understandable)
// const videoBitsPerSecond = 500000; // 500 kbps (low but viewable)

// Initialize IndexedDB
async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

// Get next chunk ID from database
async function getNextChunkId() {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAllKeys();

    request.onsuccess = () => {
      const keys = request.result;
      const nextId = keys.length > 0 ? Math.max(...keys) + 1 : 0;
      resolve(nextId);
    };
    request.onerror = () => reject(request.error);
  });
}

// Store a chunk in IndexedDB
async function storeChunk(chunk) {
  return new Promise(async (resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'));
      return;
    }

    try {
      const nextId = await getNextChunkId();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      const request = store.add({
        id: nextId,
        data: chunk,
        timestamp: Date.now(),
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    } catch (error) {
      reject(error);
    }
  });
}

// Retrieve all chunks from IndexedDB
async function getAllChunks() {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      // Sort by id to maintain order
      const chunks = request.result
        .sort((a, b) => a.id - b.id)
        .map((item) => item.data);
      resolve(chunks);
    };
    request.onerror = () => reject(request.error);
  });
}

// Clear all chunks from IndexedDB
async function clearChunks() {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'));
      return;
    }

    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onsuccess = () => {
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}

function log(...args) {
  chrome.runtime.sendMessage({ type: 'log', data: args });
}

// Initialize IndexedDB when offscreen loads
let dbInitPromise = null;
function ensureDBInitialized() {
  if (!dbInitPromise) {
    dbInitPromise = initDB()
      .then(() => {
        console.log('IndexedDB initialized successfully');
        return true;
      })
      .catch((error) => {
        console.error('Failed to initialize IndexedDB:', error);
        dbInitPromise = null; // Reset so it can be retried
        throw error;
      });
  }
  return dbInitPromise;
}

// Initialize immediately
ensureDBInitialized();

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.target === 'offscreen') {
    switch (message.type) {
      case 'start-recording':
        startRecording(message.data, message.enableAudio, message.activeTabId);
        break;
      case 'stop-recording':
        stopRecording();
        sendResponse({ status: 'stopped' });
        return true;
      case 'discard-recording':
        discardRecording();
        sendResponse({ status: 'discarded' });
        return true;
      case 'toggle-recording':
        togglePauseRecording();
        sendResponse({ status: recorder.state });
        return true;
      case 'start-desktop-recording':
        startDesktopRecording(message.data, message.enableAudio);
        break;
      case 'toggle-audio-mic':
        toggleAudio();
        sendResponse({ status: recorder });
        return true;
      case 'copy-to-clipboard':
        copyToClipboard(message.data)
          .then(() => {
            sendResponse({ msg: 'link copied to Clipboard' });
          })
          .catch((error) => {
            console.error('Clipboard copy failed:', error);
            sendResponse({ msg: 'Failed to copy', error: error.message });
          });
        return true;
      case 'get-video-blob':
        getAllChunks()
          .then((chunks) => {
            const blob = new Blob(chunks, { type: 'video/webm' });
            // Convert blob to base64 for transfer
            const reader = new FileReader();
            reader.onloadend = () => {
              sendResponse({ status: 'success', data: reader.result });
            };
            reader.onerror = (error) => {
              sendResponse({ status: 'error', error: error.message });
            };
            reader.readAsDataURL(blob);
          })
          .catch((error) => {
            console.error('Failed to get video from IndexedDB:', error);
            sendResponse({ status: 'error', error: error.message });
          });
        return true;
      case 'clear-indexeddb':
        clearChunks()
          .then(() => {
            console.log('IndexedDB cleared successfully');
            sendResponse({ status: 'cleared' });
          })
          .catch((error) => {
            console.error('Failed to clear IndexedDB:', error);
            sendResponse({ status: 'error', error: error.message });
          });
        return true;
      default:
        return true;
    }
  }
});

async function startRecording(streamId, enableAudio, activeTabId) {
  if (recorder?.state === 'recording') {
    // No action will be perfomred in this case as recording is already in progress
    return;
  }

  // Ensure DB is initialized before starting
  try {
    await ensureDBInitialized();
  } catch (error) {
    console.error('Failed to initialize IndexedDB:', error);
    chrome.runtime.sendMessage({
      action: 'toaster',
      type: 'error',
      message: 'Failed to initialize database for recording',
    });
    return;
  }

  // Clear IndexedDB before starting new recording
  try {
    await clearChunks();
    console.log('IndexedDB cleared before starting tab recording');
  } catch (error) {
    console.error('Failed to clear IndexedDB before recording:', error);
  }

  tabStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      mandatory: {
        chromeMediaSource: 'tab',
        chromeMediaSourceId: streamId,
      },
    },
    video: {
      mandatory: {
        chromeMediaSource: 'tab',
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
    console.warn('Microphone access was not granted.');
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
  recorder.ondataavailable = async (event) => {
    if (event.data && event.data.size > 0) {
      try {
        await storeChunk(event.data);
      } catch (error) {
        console.error('Failed to store chunk in IndexedDB:', error);
        // Notify user of storage failure
        chrome.runtime.sendMessage({
          action: 'toaster',
          type: 'error',
          message: 'Failed to save recording data',
        });
      }
    }
  };

  recorder.onerror = (event) => {
    console.error('[Recording] MediaRecorder error:', event.error);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.runtime.sendMessage({
          action: 'toaster',
          type: 'error',
          message: `Recording failed: ${
            event.error?.message || 'Unknown error'
          }`,
        });
      }
    });
  };

  recorder.onstop = async () => {
    chrome.runtime.sendMessage({
      action: 'saveVideoForTab',
      data: null,
    });
    // Clear state ready for next recording
    recorder = undefined;
  };

  chrome.runtime.sendMessage({
    action: 'recordingStarted',
    mode: 'currentTab',
    enableAudio: enableAudio,
    activeTabId: activeTabId,
  });

  await new Promise((res) => {
    setTimeout(res, 1000);
  });

  recorder.start(3000); // Request data every 1 second

  window.location.hash = 'recording';
  return '';
}

async function startDesktopRecording(streamId, enableAudio) {
  if (recorder?.state === 'recording') {
    // No action will be perfomred in this case as recording is already in progress
    return;
  }

  // Ensure DB is initialized before starting
  try {
    await ensureDBInitialized();
  } catch (error) {
    console.error('Failed to initialize IndexedDB:', error);
    chrome.runtime.sendMessage({
      action: 'toaster',
      type: 'error',
      message: 'Failed to initialize database for recording',
    });
    return;
  }

  // Clear IndexedDB before starting new recording
  try {
    await clearChunks();
    console.log('IndexedDB cleared before starting full screen recording');
  } catch (error) {
    console.error('Failed to clear IndexedDB before recording:', error);
  }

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
    console.warn('Microphone access was not granted.');
  }

  // Combine the streams if micStream was acquired
  const media = micStream
    ? combineAudioStreams(tabStream, micStream)
    : tabStream;

  // Start recording.
  recorder = new MediaRecorder(media, {
    mimeType,
    audioBitsPerSecond: audioBitsPerSecond,
    videoBitsPerSecond: videoBitsPerSecond,
  });
  if (!enableAudio)
    recorder.stream.getAudioTracks().forEach((t) => (t.enabled = false));

  recorder.ondataavailable = async (event) => {
    if (event.data && event.data.size > 0) {
      try {
        await storeChunk(event.data);
      } catch (error) {
        console.error('Failed to store chunk in IndexedDB:', error);
        // Notify user of storage failure
        chrome.runtime.sendMessage({
          action: 'toaster',
          type: 'error',
          message: 'Failed to save recording data',
        });
      }
    }
  };

  recorder.onerror = (event) => {
    console.error('[Desktop Recording] MediaRecorder error:', event.error);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.runtime.sendMessage({
          action: 'toaster',
          type: 'error',
          message: `Recording failed: ${
            event.error?.message || 'Unknown error'
          }`,
        });
      }
    });
  };

  recorder.onstop = async () => {
    chrome.runtime.sendMessage({
      action: 'saveVideo',
      data: null,
    });
    // Clear state ready for next recording
    recorder = undefined;
  };

  chrome.runtime.sendMessage({
    action: 'recordingStarted',
    mode: 'fullScreen',
    enableAudio: enableAudio,
  });

  recorder.start(3000); // Request data every 1 second

  window.location.hash = 'recording';
  return '';
}

async function stopRecording() {
  // Send a message to the content script
  recorder.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder.stream.getTracks().forEach((t) => t.stop());
  if (micStream) micStream.getTracks().forEach((t) => t.stop());

  tabStream.getTracks().forEach((t) => t.stop());
  // Update current state in URL
  window.location.hash = '';
}

async function discardRecording() {
  recorder.onstop = async () => {
    // Clear IndexedDB chunks when discarding
    try {
      await clearChunks();
    } catch (error) {
      console.error('Failed to clear chunks on discard:', error);
    }

    chrome.runtime.sendMessage({
      action: 'discardVideo',
    });
  };
  // Send a message to the content script
  recorder.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder.stream.getTracks().forEach((t) => t.stop());
  if (micStream) micStream.getTracks().forEach((t) => t.stop());

  tabStream.getTracks().forEach((t) => t.stop());
  // Update current state in URL
  window.location.hash = '';
}

async function togglePauseRecording() {
  if (!recorder) {
    // No action will be performed
    return;
  }
  if (recorder?.state === 'recording') {
    recorder.pause();
  } else if (recorder?.state === 'paused') {
    recorder.resume();
  } else {
    console.warn(
      'Recorder is not recording. Current state: ' + recorder?.state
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

const copyToClipboard = async (link) => {
  try {
    // Use the modern Clipboard API
    await navigator.clipboard.writeText(link);
    console.log('Link copied to clipboard:', link);
    return true;
  } catch (err) {
    console.error('Error copying text to clipboard:', err);
    // Fallback to the old method if modern API fails
    try {
      const textarea = document.createElement('textarea');
      textarea.value = link;
      textarea.style.position = 'fixed';
      textarea.style.top = '0';
      textarea.style.left = '0';
      textarea.style.width = '2em';
      textarea.style.height = '2em';
      textarea.style.padding = '0';
      textarea.style.border = 'none';
      textarea.style.outline = 'none';
      textarea.style.boxShadow = 'none';
      textarea.style.background = 'transparent';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (!success) {
        throw new Error('execCommand copy failed');
      }
      console.log('Link copied using fallback method');
      return true;
    } catch (fallbackErr) {
      console.error('Fallback copy method also failed:', fallbackErr);
      throw fallbackErr;
    }
  }
};
