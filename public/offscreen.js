let recorder;
let micStream;
// let videoStream;
let tabStream;
let data = [];

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.target === "offscreen") {
    switch (message.type) {
      case "start-recording":
        startRecording(
          message.data,
          message.enableAudio,
          message.enableVideoStream,
          message.activeTabId
        );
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
        startDesktopRecording(
          message.data,
          message.enableAudio,
          message.enableVideoStream
        );
        break;
      case "toggle-audio-mic":
        toggleAudio();
        sendResponse({ status: recorder });
        return true;
      default:
        console.log("Unrecognized message:", message.type);
    }
  }
});

async function startRecording(streamId, enableAudio, activeTabId, enableVideo) {
  if (recorder?.state === "recording") {
    console.log("Called startRecording while recording is in progress.");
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
    // Attempt to get microphone audio
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });
  } catch (error) {
    console.warn("Microphone access was not granted.");
  }

  // try {
  //   // Attempt to get microphone audio
  //   videoStream =
  //     enableVideo &&
  //     (await navigator.mediaDevices.getUserMedia({
  //       video: true,
  //     }));
  // } catch (error) {
  //   console.warn("Camera access was not granted.");
  // }
  // console.log(tabStream, micStream, videoStream, enableVideo);

  // Combine the streams if micStream was acquired
  const media = micStream
    ? combineAudioStreams(tabStream, micStream)
    : tabStream;

  // Continue to play the captured audio to the user.
  const output = new AudioContext();
  const source = output.createMediaStreamSource(tabStream);
  source.connect(output.destination);

  recorder = new MediaRecorder(media, { mimeType: "video/webm" });
  if (!enableAudio)
    recorder.stream.getAudioTracks().forEach((t) => (t.enabled = false));
  recorder.ondataavailable = (event) => data.push(event.data);
  recorder.onstop = () => {
    const blob = new Blob(data, { type: "video/webm" });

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
    mode: "tabRecording",
    enableAudio: enableAudio,
    // enableVideo: videoStream && enableVideo ? true : false,
    activeTabId: activeTabId,
  });

  recorder.start();

  window.location.hash = "recording";
  return "";
}

async function startDesktopRecording(streamId, enableAudio, videoStream) {
  if (recorder?.state === "recording") {
    console.log("Called startRecording while recording is in progress.");
  }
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
  recorder = new MediaRecorder(media, { mimeType: "video/webm" });
  if (!enableAudio)
    recorder.stream.getAudioTracks().forEach((t) => (t.enabled = false));
  recorder.ondataavailable = (event) => data.push(event.data);
  recorder.onstop = () => {
    const blob = new Blob(data, { type: "video/webm" });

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
    mode: "desktopRecording",
    enableAudio: enableAudio,
  });
  recorder.start();

  window.location.hash = "recording";
  return "";
}

async function stopRecording() {
  // Send a message to the content script
  recorder.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder.stream.getTracks().forEach((t) => t.stop());
  if (micStream) micStream.getTracks().forEach((t) => t.stop());
  // if (videoStream) videoStream.getTracks().forEach((t) => t.stop());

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
  // if (videoStream) videoStream.getTracks().forEach((t) => t.stop());

  tabStream.getTracks().forEach((t) => t.stop());
  // Update current state in URL
  window.location.hash = "";
}

async function togglePauseRecording() {
  if (!recorder) {
    console.log("No recorder initialized");
  }
  if (recorder.state === "recording") {
    recorder.pause();
  } else if (recorder.state === "paused") {
    recorder.resume();
  } else {
    console.log("Recorder is not recording. Current state: " + recorder.state);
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
