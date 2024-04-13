let recorder;
let data = [];

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.target === 'offscreen') {
    switch (message.type) {
      case 'start-recording':
        startRecording(message.data, message.preview);
        break;
      case 'stop-recording':
        stopRecording();
        sendResponse({ status: 'stopped' });
        return true;
      case 'toggle-recording':
        togglePauseRecording();
        sendResponse({ status: recorder.state });
        return true;
      case 'start-desktop-recording':
        startDesktopRecording(message.data, message.preview);
        break;
      case 'stop-desktop-recording':
        stopRecording();
        sendResponse({ status: 'stopped' });
        return true;
      case 'toggle-desktop-recording':
        togglePauseRecording();
        sendResponse({ status: recorder.state });
        return true;
      default:
        throw new Error('Unrecognized message:', message.type);
    }
  }
});

async function startRecording(streamId, preview) {
  if (recorder?.state === 'recording') {
    throw new Error('Called startRecording while recording is in progress.');
  }
  const media = await navigator.mediaDevices.getUserMedia({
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

  // Continue to play the captured audio to the user.
  const output = new AudioContext();
  const source = output.createMediaStreamSource(media);
  source.connect(output.destination);

  // Start recording.
  recorder = new MediaRecorder(media, { mimeType: 'video/webm' });
  recorder.ondataavailable = (event) => data.push(event.data);
  recorder.onstop = () => {
    const blob = new Blob(data, { type: 'video/webm' });

    // Convert blob to data URL
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result;
      chrome.runtime.sendMessage({
        action: 'saveVideo',
        data: base64data,
        preview: preview,
      });
    };

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
  };
  chrome.runtime.sendMessage({
    action: 'recordingStarted',
  });
  recorder.start();

  window.location.hash = 'recording';
  return '';
}

async function startDesktopRecording(streamId, preview) {
  if (recorder?.state === 'recording') {
    throw new Error('Called startRecording while recording is in progress.');
  }
  const media = await navigator.mediaDevices.getDisplayMedia({
    audio: true,
    video: true,
  });

  // Continue to play the captured audio to the user.
  // const output = new AudioContext();
  // const source = output.createMediaStreamSource(media);
  // source.connect(output.destination);

  // Start recording.
  recorder = new MediaRecorder(media, { mimeType: 'video/webm' });
  recorder.ondataavailable = (event) => data.push(event.data);
  recorder.onstop = () => {
    const blob = new Blob(data, { type: 'video/webm' });

    // Convert blob to data URL
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result;
      chrome.runtime.sendMessage({
        action: 'saveVideo',
        data: base64data,
        preview: preview,
      });
    };

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
  };
  chrome.runtime.sendMessage({
    action: 'recordingStarted',
  });
  recorder.start();

  window.location.hash = 'recording';
  return '';
}

async function stopRecording() {
  // Send a message to the content script

  recorder.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder.stream.getTracks().forEach((t) => t.stop());

  // Update current state in URL
  window.location.hash = '';
}

async function togglePauseRecording() {
  if (!recorder) {
    throw new Error('No recorder initialized');
  }
  if (recorder.state === 'recording') {
    recorder.pause();
  } else if (recorder.state === 'paused') {
    recorder.resume();
  } else {
    throw new Error(
      'Recorder is not recording. Current state: ' + recorder.state
    );
  }
}
