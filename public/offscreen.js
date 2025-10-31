let recorder;
let micStream;
let tabStream;
let data = [];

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

function log(...args) {
  chrome.runtime.sendMessage({ type: 'log', data: args });
}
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
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      data.push(event.data);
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

  recorder.onstop = () => {
    const blob = new Blob(data, { type: 'video/webm' });

    // Convert blob to data URL
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result;
      chrome.runtime.sendMessage({
        action: 'saveVideoForTab',
        data: base64data,
      });
    };

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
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

  recorder.start(1000); // Request data every 1 second

  window.location.hash = 'recording';
  return '';
}

async function startDesktopRecording(streamId, enableAudio) {
  if (recorder?.state === 'recording') {
    // No action will be perfomred in this case as recording is already in progress
    return;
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
  recorder = new MediaRecorder(media, { mimeType });
  if (!enableAudio)
    recorder.stream.getAudioTracks().forEach((t) => (t.enabled = false));

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      data.push(event.data);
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

  recorder.onstop = () => {
    const blob = new Blob(data, { type: 'video/webm' });

    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result;
      chrome.runtime.sendMessage({
        action: 'saveVideo',
        data: base64data,
      });
    };

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
  };

  chrome.runtime.sendMessage({
    action: 'recordingStarted',
    mode: 'fullScreen',
    enableAudio: enableAudio,
  });

  recorder.start(1000); // Request data every 1 second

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
  recorder.onstop = () => {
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
