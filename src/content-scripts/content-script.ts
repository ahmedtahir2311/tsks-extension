/**
 *
 * Make 2 different content scripts. 1 for React app injected UI & 1 for devtools. Devtools in MAIN scope and UI in isolated scope.
 *
 */

import "../assets/injection-main.css";

//@ts-ignore
window.crosscheckExtensionCSLoaded = true;

const contentScriptPort = chrome.runtime.connect({ name: "devtools" });

const injectScript = (file, node, cb) => {
  const scriptId = "inject-script-id";
  if (document.getElementById(scriptId)) {
    cb();
    return;
  }
  const th = document.getElementsByTagName(node)[0];
  const s = document.createElement("script");
  s.id = scriptId;
  s.setAttribute("type", "module");
  s.setAttribute("src", file);

  s.onload = cb;

  th.appendChild(s);

  console.log("Devtools Script Injected ");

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
};

injectScript(
  chrome.runtime.getURL("assets/crosscheck-devtools.js"),
  "body",
  () => {}
);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "startDevtoolsCapture") {
    console.log("start");

    captureDevtools(message);
  } else if (message.action === "stopDevtoolsCapture") {
    console.log("stop");
    unCaptureDevtools(message);
  }
  //  else if (message.action === "startInstantRecording") {
  //   handleReplayRecording();
  // } else if (message.action === "stopInstantRecording") {
  //   handleStopReplayRecording();
  // }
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
