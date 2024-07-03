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

const contentScriptPort = chrome.runtime.connect({ name: "devtools" });

window.addEventListener("message", async (event) => {
  if (
    event.source === window &&
    event.data.type &&
    event.data.type !== "FROM_EXTENSION"
  ) {
    try {
      contentScriptPort.postMessage(event.data);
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
  }
});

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
    blockSelector: "crosscheck-ext",
    maskInputOptions: {
      password: true,
    },
    // sampling: {
    //   //@ts-ignore
    //   fullSnapshot: 6000,
    // },
    recordCanvas: true,
    collectFonts: true,
    // checkoutEveryNth: 500,
    // checkoutEveryNms: 1000,
  });
};

const handleStopReplayRecording = () => {
  if (!stopFunction) return;

  stopFunction && stopFunction();
  stopFunction = null;
};
