/**
 *
 * Make 2 different content scripts. 1 for React app injected UI & 1 for devtools. Devtools in MAIN scope and UI in isolated scope.
 *
 */

import '../assets/injection-main.css';
import { record } from 'rrweb';

//@ts-ignore
window.crosscheckExtensionCSLoaded = true;
let stopFunction = null;

let contentScriptPort = null;

function createPort() {
  try {
    // Clean up old port if exists
    if (contentScriptPort) {
      contentScriptPort.disconnect();
    }

    const port = chrome.runtime.connect({ name: 'devtools' });

    let isReconnecting = false;
    port.onDisconnect.addListener(() => {
      if (isReconnecting) return;
      isReconnecting = true;

      setTimeout(() => {
        contentScriptPort = createPort();
        isReconnecting = false;
      }, 100);
    });

    return port;
  } catch (e) {
    return null;
  }
}

function ensurePort() {
  if (!contentScriptPort) {
    contentScriptPort = createPort();
  }
  return contentScriptPort;
}

function postToBackground(data) {
  const port = ensurePort();
  if (!port) return;
  try {
    port.postMessage(data);
  } catch (err) {
    // Retry once by recreating the port
    try {
      contentScriptPort = createPort();
      contentScriptPort && contentScriptPort.postMessage(data);
    } catch (e) {
      // swallow to avoid breaking page
    }
  }
}

window.addEventListener('message', async (event) => {
  if (
    event.source === window &&
    event.data.type &&
    event.data.type !== 'FROM_EXTENSION'
  ) {
    try {
      postToBackground(event.data);
    } catch (error) {}
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startDevtoolsCapture') {
    captureDevtools(message);
  } else if (message.action === 'stopDevtoolsCapture') {
    unCaptureDevtools(message);
  } else if (message.action === 'startInstantRecording') {
    handleReplayRecording();
  } else if (message.action === 'stopInstantRecording') {
    handleStopReplayRecording();
  } else if (message.action === 'SHOW_TOAST') {
    handleSendNotification();
  }
});

const handleSendNotification = () => {
  window.postMessage(
    {
      type: 'FROM_EXTENSION',
      action: 'SHOW_TOAST',
    },
    '*'
  );
};
const captureDevtools = (message) => {
  window.postMessage(
    {
      type: 'FROM_EXTENSION',
      action: message.action,
      recordDevTools: message.recordDevTools,
    },
    '*'
  );
};

const unCaptureDevtools = (message) => {
  window.postMessage(
    {
      type: 'FROM_EXTENSION',
      action: message.action,
      recordDevTools: message.recordDevTools,
    },
    '*'
  );
};

const handleReplayRecording = () => {
  if (stopFunction) return;
  stopFunction = record({
    emit: (event) => {
      try {
        // Check if port exists before posting
        const port = ensurePort();
        if (!port) {
          console.warn('Port not available for instant replay');
          return;
        }
        port.postMessage({
          action: 'recordInstantReplayEvent',
          event,
        });
      } catch (error) {
        console.error('Error in Emitting Event. Refresh the Page: ', error);
        if (stopFunction) {
          stopFunction();
          stopFunction = null;
        }
      }
    },
    // Block our extension UI from being recorded
    blockSelector: '#crosscheck-ext',
    maskInputOptions: {
      password: true,
    },
    recordCanvas: true,
    collectFonts: true,

    // Memory optimization: Create a full snapshot every 30s instead of storing
    // thousands of incremental mutations. This reduces memory usage significantly.
    // When replaying, rrweb can jump to the nearest snapshot instead of replaying
    // all events from the beginning.
    checkoutEveryNms: 30000,

    // Sampling configuration for better performance on high-frequency events
    sampling: {
      // Limit mouse movement tracking to reduce event spam
      mousemove: true,
      mouseInteraction: {
        MouseUp: false,
        MouseDown: false,
        Click: true,
        ContextMenu: false,
        DblClick: true,
        Focus: false,
        Blur: false,
        TouchStart: false,
        TouchEnd: false,
      },
      scroll: 150, // Throttle scroll events to once per 150ms
      input: 'last', // Only record the last input value, not every keystroke
    },
  });
};

const handleStopReplayRecording = () => {
  if (!stopFunction) return;

  // clearInterval(interval);
  stopFunction && stopFunction();
  stopFunction = null;
};
