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

// Reconnection state management
let isReconnecting = false;
let reconnectAttempts = 0;
let reconnectTimeout = null;
const MAX_RECONNECT_ATTEMPTS = 10;
const BASE_DELAY = 100;
const MAX_DELAY = 5000;

function getReconnectDelay() {
  // Exponential backoff: 100ms, 200ms, 400ms, 800ms, 1600ms, 3200ms, 5000ms (capped)
  const delay = Math.min(
    BASE_DELAY * Math.pow(2, reconnectAttempts),
    MAX_DELAY
  );
  return delay;
}

function createPort() {
  try {
    // Clean up old port if exists
    if (contentScriptPort) {
      try {
        contentScriptPort.disconnect();
      } catch (e) {
        // Port may already be disconnected
      }
      contentScriptPort = null;
    }

    const port = chrome.runtime.connect({ name: 'devtools' });

    // Reset reconnection state on successful connection
    reconnectAttempts = 0;
    isReconnecting = false;

    port.onDisconnect.addListener(() => {
      // Validate we're not already reconnecting
      if (isReconnecting) {
        return;
      }

      // Check if we've exceeded max attempts
      if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        console.warn(
          '[Crosscheck] Max reconnection attempts reached. Please reload the page.'
        );
        isReconnecting = false;
        return;
      }

      isReconnecting = true;
      contentScriptPort = null;

      // Clear any existing reconnection timeout
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }

      const delay = getReconnectDelay();
      reconnectAttempts++;

      reconnectTimeout = setTimeout(() => {
        try {
          contentScriptPort = createPort();

          // Validate the port was created successfully
          if (contentScriptPort) {
            isReconnecting = false;
            reconnectTimeout = null;
          } else {
            // Failed to create port, will retry on next attempt
            isReconnecting = false;
          }
        } catch (e) {
          console.error('[Crosscheck] Error reconnecting port:', e);
          isReconnecting = false;
        }
      }, delay);
    });

    return port;
  } catch (e) {
    console.error('[Crosscheck] Error creating port:', e);
    return null;
  }
}

function ensurePort() {
  // Don't create a new port if we're already in the process of reconnecting
  if (isReconnecting) {
    return null;
  }

  // Validate existing port is still connected
  if (contentScriptPort) {
    try {
      // Test if port is still alive by checking if we can access its name
      const isAlive = contentScriptPort.name !== undefined;
      if (isAlive) {
        return contentScriptPort;
      }
    } catch (e) {
      // Port is disconnected, clear it
      contentScriptPort = null;
    }
  }

  // Create new port if needed and not reconnecting
  if (!contentScriptPort && !isReconnecting) {
    contentScriptPort = createPort();
  }

  return contentScriptPort;
}

function postToBackground(data) {
  const port = ensurePort();
  if (!port) {
    // Port is not available (likely reconnecting), message will be lost
    // This is acceptable for non-critical messages
    return;
  }

  try {
    port.postMessage(data);
  } catch (err) {
    // Port disconnected, let the reconnection mechanism handle it
    // Don't try to recreate the port here to avoid race conditions
    console.warn(
      '[Crosscheck] Failed to post message, port disconnected:',
      err
    );
    contentScriptPort = null;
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
