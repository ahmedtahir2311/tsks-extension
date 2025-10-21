let recorder;
let micStream;
let tabStream;
let data = [];

const mimeTypes = [
  // "video/webm;codecs=avc1",
  // "video/webm",
  "video/webm;codecs=vp8,opus",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm;codecs=h264",
];

const audioBitsPerSecond = 96000;
const videoBitsPerSecond = 2500000;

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
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      data.push(event.data);
      console.log(`[Recording] Data chunk received: ${(event.data.size / 1024 / 1024).toFixed(2)} MB`);
    }
  };

  recorder.onerror = (event) => {
    console.error('[Recording] MediaRecorder error:', event.error);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.runtime.sendMessage({
          action: "toaster",
          type: "error",
          message: `Recording failed: ${event.error?.message || 'Unknown error'}`
        });
      }
    });
  };

  // Monitor track health - detect when mic/cam stop unexpectedly
  const allTracks = [...tabStream.getTracks(), ...(micStream ? micStream.getTracks() : [])];
  allTracks.forEach(track => {
    track.addEventListener('ended', () => {
      console.warn(`[Recording] Track ended unexpectedly: ${track.kind} (${track.label})`);
      if (recorder && recorder.state === 'recording') {
        console.error('[Recording] Track ended during recording! This will cause issues.');
      }
    });
  });

  recorder.onstop = () => {
    const blob = new Blob(data, { type: "video/webm" });

    console.log(`[Recording] Recording stopped. Total size: ${(blob.size / 1024 / 1024).toFixed(2)} MB`);

    // Convert blob to data URL
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result;
      chrome.runtime.sendMessage({
        action: "saveVideoForTab",
        data: base64data,
      });
    };

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
  };

  chrome.runtime.sendMessage({
    action: "recordingStarted",
    mode: "currentTab",
    enableAudio: enableAudio,
    activeTabId: activeTabId,
  });

  await new Promise((res) => {
    setTimeout(res, 1000);
  });

  // CRITICAL FIX: Use timeslice to periodically flush data chunks
  // This prevents memory bloat and keeps streams healthy during long recordings
  recorder.start(1000); // Request data every 1 second
  console.log('[Recording] Started with 1s timeslice for long recording support');

  window.location.hash = "recording";
  return "";
}

async function startDesktopRecording(streamId, enableAudio) {
  if (recorder?.state === "recording") {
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

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      data.push(event.data);
      console.log(`[Desktop Recording] Data chunk received: ${(event.data.size / 1024 / 1024).toFixed(2)} MB`);
    }
  };

  recorder.onerror = (event) => {
    console.error('[Desktop Recording] MediaRecorder error:', event.error);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.runtime.sendMessage({
          action: "toaster",
          type: "error",
          message: `Recording failed: ${event.error?.message || 'Unknown error'}`
        });
      }
    });
  };

  // Monitor track health - detect when mic/cam stop unexpectedly
  const allTracks = [...tabStream.getTracks(), ...(micStream ? micStream.getTracks() : [])];
  allTracks.forEach(track => {
    track.addEventListener('ended', () => {
      console.warn(`[Desktop Recording] Track ended unexpectedly: ${track.kind} (${track.label})`);
      if (recorder && recorder.state === 'recording') {
        console.error('[Desktop Recording] Track ended during recording! This will cause issues.');
      }
    });
  });

  recorder.onstop = () => {
    const blob = new Blob(data, { type: "video/webm" });

    console.log(`[Desktop Recording] Recording stopped. Total size: ${(blob.size / 1024 / 1024).toFixed(2)} MB`);

    // Convert blob to data URL
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result;
      chrome.runtime.sendMessage({
        action: "saveVideo",
        data: base64data,
      });
    };

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
  };

  chrome.runtime.sendMessage({
    action: "recordingStarted",
    mode: "fullScreen",
    enableAudio: enableAudio,
  });

  // CRITICAL FIX: Use timeslice to periodically flush data chunks
  // This prevents memory bloat and keeps streams healthy during long recordings
  recorder.start(1000); // Request data every 1 second
  console.log('[Desktop Recording] Started with 1s timeslice for long recording support');

  window.location.hash = "recording";
  return "";
}

async function stopRecording() {
  // Send a message to the content script
  recorder.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder.stream.getTracks().forEach((t) => t.stop());
  if (micStream) micStream.getTracks().forEach((t) => t.stop());

  tabStream.getTracks().forEach((t) => t.stop());
  // Update current state in URL
  window.location.hash = "";
}

async function discardRecording() {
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
