import { indexedDBService } from '../background/services/indexeddb';

let recorder: MediaRecorder | undefined;
let micStream: MediaStream | undefined;
let tabStream: MediaStream | undefined;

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

// Initialize IndexedDB when offscreen loads
indexedDBService.initializePersistent().catch((error) => {
  console.error('Failed to initialize IndexedDB:', error);
});

chrome.runtime.onMessage.addListener(async (message, _sender, sendResponse) => {
  if (message.target === 'offscreen') {
    switch (message.type) {
      case 'start-recording':
        startRecording(message.data, message.enableAudio, message.activeTabId);
        return true;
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
        sendResponse({ status: recorder?.state });
        return true;
      case 'start-desktop-recording':
        startDesktopRecording(message.data, message.enableAudio);
        return true;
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
        indexedDBService
          .getVideoAsDataUri()
          .then((dataUri) => {
            sendResponse({ status: 'success', data: dataUri });
          })
          .catch((error) => {
            console.error('Failed to get video from IndexedDB:', error);
            sendResponse({ status: 'error', error: error.message });
          });
        return true;
      case 'clear-indexeddb':
        indexedDBService
          .clearChunks()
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

async function startRecording(streamId: string, enableAudio: boolean, activeTabId: number) {
  if (recorder?.state === 'recording') {
    // No action will be performed in this case as recording is already in progress
    return;
  }

  // Ensure DB is initialized before starting
  try {
    await indexedDBService.initializePersistent();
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
    await indexedDBService.clearChunks();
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
    } as any,
    video: {
      mandatory: {
        chromeMediaSource: 'tab',
        chromeMediaSourceId: streamId,
      },
    } as any,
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
        await indexedDBService.storeChunk(event.data);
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

  recorder.onerror = (event: Event) => {
    console.error('[Recording] MediaRecorder error:', (event as any).error);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.runtime.sendMessage({
          action: 'toaster',
          type: 'error',
          message: `Recording failed: ${
            (event as any).error?.message || 'Unknown error'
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

  recorder.start(3000); // Request data every 3 seconds

  window.location.hash = 'recording';
  return '';
}

async function startDesktopRecording(_streamId: string, enableAudio: boolean) {
  if (recorder?.state === 'recording') {
    // No action will be performed in this case as recording is already in progress
    return;
  }

  // Ensure DB is initialized before starting
  try {
    await indexedDBService.initializePersistent();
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
    await indexedDBService.clearChunks();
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
        await indexedDBService.storeChunk(event.data);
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

  recorder.onerror = (event: Event) => {
    console.error('[Desktop Recording] MediaRecorder error:', (event as any).error);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.runtime.sendMessage({
          action: 'toaster',
          type: 'error',
          message: `Recording failed: ${
            (event as any).error?.message || 'Unknown error'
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

  recorder.start(3000); // Request data every 3 seconds

  window.location.hash = 'recording';
  return '';
}

async function stopRecording() {
  // Send a message to the content script
  recorder?.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder?.stream.getTracks().forEach((t) => t.stop());
  if (micStream) micStream.getTracks().forEach((t) => t.stop());

  tabStream?.getTracks().forEach((t) => t.stop());
  // Update current state in URL
  window.location.hash = '';
}

async function discardRecording() {
  if (recorder) {
    recorder.onstop = async () => {
      // Clear IndexedDB chunks when discarding
      try {
        await indexedDBService.clearChunks();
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

    tabStream?.getTracks().forEach((t) => t.stop());
  }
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

function combineAudioStreams(tabStream: MediaStream, micStream: MediaStream): MediaStream {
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
  recorder?.stream.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
}

const copyToClipboard = async (link: string): Promise<boolean> => {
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
