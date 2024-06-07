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
    console.log("i am Getting message to start Instant Record");
    // handleReplayRecording();
  } else if (message.action === "stopInstantRecording") {
    console.log("i am Getting message to stop Instant Record");
    // handleStopReplayRecording();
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
  stopFunction = record({
    emit: (event) => {
      contentScriptPort.postMessage({
        action: "recordInstantReplayEvent",
        event,
      });
    },
    blockClass: "rr-block",
    maskInputOptions: {
      password: true,
    },
  });
};

const handleStopReplayRecording = () => {
  stopFunction && stopFunction();
  stopFunction = null;
};
