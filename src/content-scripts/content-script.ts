/**
 *
 * Make 2 different content scripts. 1 for React app injected UI & 1 for devtools. Devtools in MAIN scope and UI in isolated scope.
 *
 */

import { record } from 'rrweb';

//@ts-ignore
window.crosscheckExtensionCSLoaded = true;
let stopFunction = null;
let imageObserver = null;

let contentScriptPort = null;

// Reconnection state management
let isReconnecting = false;
let reconnectAttempts = 0;
let reconnectTimeout = null;
const MAX_RECONNECT_ATTEMPTS = 10;
const BASE_DELAY = 100;
const MAX_DELAY = 5000;

function getReconnectDelay() {
  const delay = Math.min(
    BASE_DELAY * Math.pow(2, reconnectAttempts),
    MAX_DELAY
  );
  return delay;
}

function createPort() {
  try {
    if (contentScriptPort) {
      try {
        contentScriptPort.disconnect();
      } catch (e) {}
      contentScriptPort = null;
    }

    const port = chrome.runtime.connect({ name: 'devtools' });

    reconnectAttempts = 0;
    isReconnecting = false;

    port.onDisconnect.addListener(() => {
      if (isReconnecting) {
        return;
      }

      if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        console.warn(
          '[Crosscheck] Max reconnection attempts reached. Please reload the page.'
        );
        isReconnecting = false;
        return;
      }

      isReconnecting = true;
      contentScriptPort = null;

      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }

      const delay = getReconnectDelay();
      reconnectAttempts++;

      reconnectTimeout = setTimeout(() => {
        try {
          contentScriptPort = createPort();

          if (contentScriptPort) {
            isReconnecting = false;
            reconnectTimeout = null;
          } else {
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
  if (isReconnecting) {
    return null;
  }

  if (contentScriptPort) {
    try {
      const isAlive = contentScriptPort.name !== undefined;
      if (isAlive) {
        return contentScriptPort;
      }
    } catch (e) {
      contentScriptPort = null;
    }
  }

  if (!contentScriptPort && !isReconnecting) {
    contentScriptPort = createPort();
  }

  return contentScriptPort;
}

function postToBackground(data) {
  const port = ensurePort();
  if (!port) {
    return;
  }

  try {
    port.postMessage(data);
  } catch (err) {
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

chrome.runtime.onMessage.addListener((message) => {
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
  
  // Helper function to configure image CORS
  const configureImageCORS = (img) => {
    if (img.crossOrigin !== 'anonymous' && !img.complete) {
      try {
        img.crossOrigin = 'anonymous';
      } catch (e) {
        // Ignore errors
      }
    }
  };
  
  // Pre-configure existing images
  const images = document.querySelectorAll('img');
  images.forEach(configureImageCORS);
  
  // Watch for new images being added to the DOM
  imageObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeName === 'IMG') {
          configureImageCORS(node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as Element;
          const imgs = element.querySelectorAll('img');
          imgs.forEach(configureImageCORS);
        }
      });
    });
  });
  
  imageObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });
  
  stopFunction = record({
    emit: (event) => {
      try {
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
    blockSelector: '#crosscheck-ext',
    maskInputOptions: {
      password: true,
    },
    recordCanvas: true,
    collectFonts: true,
    inlineImages: true,
    inlineStylesheet: true,
    recordCrossOriginIframes: false,
    dataURLOptions: {
      type: 'image/webp',
      quality: 0.6,
    },
    errorHandler: (error) => {
      console.warn('rrweb recording error:', error);
      return true; // Continue recording despite errors
    },
    checkoutEveryNms: 30000,
    sampling: {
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
      scroll: 150,
      input: 'last',
    },
  });
};

const handleStopReplayRecording = () => {
  if (!stopFunction) return;

  // Stop the mutation observer
  if (imageObserver) {
    imageObserver.disconnect();
    imageObserver = null;
  }

  // clearInterval(interval);
  stopFunction && stopFunction();
  stopFunction = null;
};
