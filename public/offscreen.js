chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.target === 'offscreen') {
    switch (message.type) {
      case 'start-recording':
        const some = await startRecording(message.data, message.preview);
        sendResponse(some);
        break;
      case 'stop-recording':
        stopRecording();
        sendResponse({ status: 'stopped' });
        return true;
      default:
        throw new Error('Unrecognized message:', message.type);
    }
  }
});

let recorder;
let data = [];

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
        action: 'save-video',
        data: base64data,
        preview: preview
      });
    };

    // Clear state ready for next recording
    recorder = undefined;
    data = [];
  };
  recorder.start();

  window.location.hash = 'recording';
  return 'greatttt';
}

async function stopRecording() {
  // Send a message to the content script
  window.postMessage(
    { type: 'FROM_OFFSCREEN', data: 'Hello from offscreen.js!' },
    '*'
  );
  recorder.stop();

  // Stopping the tracks makes sure the recording icon in the tab is removed.
  recorder.stream.getTracks().forEach((t) => t.stop());

  // Update current state in URL
  window.location.hash = '';
}
