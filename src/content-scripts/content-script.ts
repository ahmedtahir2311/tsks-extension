/**
 *
 * Make 2 different content scripts. 1 for React app injected UI & 1 for devtools. Devtools in MAIN scope and UI in isolated scope.
 *
 */

import "../assets/injection-main.css";
import { record } from "rrweb";

//@ts-ignore
window.crosscheckExtensionCSLoaded = true;
let stopFunction = null;

let contentScriptPort = null;

function createPort() {
  try {
    const port = chrome.runtime.connect({ name: "devtools" });
    // Recreate the port on disconnect (service worker restarts, etc.)
    port.onDisconnect.addListener(() => {
      try {
        contentScriptPort = createPort();
      } catch (e) {}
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

window.addEventListener("message", async (event) => {
  if (
    event.source === window &&
    event.data.type &&
    event.data.type !== "FROM_EXTENSION"
  ) {
    try {
      postToBackground(event.data);
    } catch (error) {}
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "startDevtoolsCapture") {
    captureDevtools(message);
  } else if (message.action === "stopDevtoolsCapture") {
    unCaptureDevtools(message);
  } else if (message.action === "startInstantRecording") {
    handleReplayRecording();
  } else if (message.action === "stopInstantRecording") {
    handleStopReplayRecording();
  } else if (message.action === "SHOW_TOAST") {
    handleSendNotification();
  }
});

const handleSendNotification = () => {
  window.postMessage(
    {
      type: "FROM_EXTENSION",
      action: "SHOW_TOAST"
    },
    "*"
  );
};
const captureDevtools = (message) => {
  window.postMessage(
    {
      type: "FROM_EXTENSION",
      action: message.action,
      recordDevTools: message.recordDevTools,
    },
    "*"
  );
};

const unCaptureDevtools = (message) => {
  window.postMessage(
    {
      type: "FROM_EXTENSION",
      action: message.action,
      recordDevTools: message.recordDevTools,
    },
    "*"
  );
};
let interval = null;

const handleReplayRecording = () => {
  if (stopFunction) return;
  stopFunction = record({
    emit: (event) => {
      try {
        contentScriptPort.postMessage({
          action: "recordInstantReplayEvent",
          event,
        });
      } catch (error) {
        console.error("Error in Emitting Event. Refresh the Page: ", error);
      }
    },
    // blockSelector: "crosscheck-ext",
    blockSelector: "#crosscheck-ext",
    maskInputOptions: {
      password: true,
    },

    recordCanvas: true,
    collectFonts: true,
    // checkoutEveryNth: 500,
    checkoutEveryNms: 30000,
  });
};

const handleStopReplayRecording = () => {
  if (!stopFunction) return;

  // clearInterval(interval);
  stopFunction && stopFunction();
  stopFunction = null;
};
