/**
 *
 * Make 2 different content scripts. 1 for React app injected UI & 1 for devtools. Devtools in MAIN scope and UI in isolated scope.
 *
 */

import React from "react";
import { createRoot } from "react-dom/client";
import { record } from "rrweb";

import "../assets/injection-main.css";
import InjectedApp from "../injected-ui/index";
import localStorage from "../utils/localstorage";

//@ts-ignore
window.crosscheckExtensionCSLoaded = true;

let stopFunction = null;
let isCapturingDevtools = false;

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

(async () => {
  const shadowHost = document.createElement("crosscheck-ext");
  document.body.appendChild(shadowHost);

  if (!shadowHost.shadowRoot) {
    shadowHost.attachShadow({ mode: "open" });
  }

  const rootElement = shadowHost.shadowRoot;

  const style = document.createElement("style");
  style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Public+Sans:wght@100;200;300;400;500;600;700;800;900&display=swap');
  
      * {
        font-family: 'Public Sans', sans-serif !important;
      }
      :host {
        --toastify-color-light: #fff;
        --toastify-color-dark: #121212;
        --toastify-color-info: #3498db;
        --toastify-color-success: #07bc0c;
        --toastify-color-warning: #f1c40f;
        --toastify-color-error: #e74c3c;
        --toastify-color-transparent: rgba(255, 255, 255, 0.7);
        --toastify-icon-color-info: var(--toastify-color-info);
        --toastify-icon-color-success: var(--toastify-color-success);
        --toastify-icon-color-warning: var(--toastify-color-warning);
        --toastify-icon-color-error: var(--toastify-color-error);
        --toastify-toast-width: 320px;
        --toastify-toast-offset: 16px;
        --toastify-toast-top: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-top)
        );
        --toastify-toast-right: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-right)
        );
        --toastify-toast-left: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-left)
        );
        --toastify-toast-bottom: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-bottom)
        );
        --toastify-toast-background: #fff;
        --toastify-toast-min-height: 64px;
        --toastify-toast-max-height: 800px;
        --toastify-toast-bd-radius: 6px;
        --toastify-font-family: sans-serif;
        --toastify-z-index: 9999;
        --toastify-text-color-light: #757575;
        --toastify-text-color-dark: #fff;
        --toastify-text-color-info: #fff;
        --toastify-text-color-success: #fff;
        --toastify-text-color-warning: #fff;
        --toastify-text-color-error: #fff;
        --toastify-spinner-color: #616161;
        --toastify-spinner-color-empty-area: #e0e0e0;
        --toastify-color-progress-light: linear-gradient(
          to right,
          #4cd964,
          #5ac8fa,
          #007aff,
          #34aadc,
          #5856d6,
          #ff2d55
        );
        --toastify-color-progress-dark: #bb86fc;
        --toastify-color-progress-info: var(--toastify-color-info);
        --toastify-color-progress-success: var(--toastify-color-success);
        --toastify-color-progress-warning: var(--toastify-color-warning);
        --toastify-color-progress-error: var(--toastify-color-error);
        --toastify-color-progress-bgo: 0.2;
      }
      
     
    `;
  rootElement.appendChild(style);

  const settings: any = (await localStorage.get("settings")) || {};
  const currentDomain = window.location.hostname;

  if (
    settings.instantReplay &&
    settings.alwaysEnableUrls.find((url) => url.includes(currentDomain))
  ) {
    console.log("Should start Instant Replay");

    //this function will check for Devtools Recording
    startRecordingDevTools({
      action: "startDevtoolsCapture",
      recordDevTools: settings.devtoolsRecording,
    });

    handleReplayRecording();
  } else {
    console.log("Should Not start Instant Replay & dev Recording ");
  }

  createRoot(rootElement).render(
    <React.StrictMode>
      <InjectedApp />
    </React.StrictMode>
  );
})();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "startDevtoolsCapture") {
    if (!isCapturingDevtools) {
      startRecordingDevTools(message);
    } else {
      console.log("devtoolsAlreadyRecording");
    }
  } else if (message.action === "stopDevtoolsCapture") {
    stopRecordingDevTools(message);
  } else if (message.action === "instantRecording") {
    checkForInstantRecording();
  }
});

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

const checkForInstantRecording = async () => {
  const settings: any = (await localStorage.get("settings")) || {};

  const currentDomain = window.location.hostname;
  console.log("Get Message on Change of settings", { settings });

  if (
    settings.instantReplay &&
    settings.alwaysEnableUrls.find((url) => url.includes(currentDomain))
  ) {
    console.log("Should Capture");

    if (!stopFunction) {
      handleReplayRecording();
      if (!isCapturingDevtools) {
        startRecordingDevTools({
          action: "startDevtoolsCapture",
          recordDevTools: settings.devtoolsRecording,
        });
      } else {
        console.warn("DevTools Already Capturing ");
      }
    }
  } else if (
    !settings.instantReplay ||
    (settings.instantReplay &&
      !settings.alwaysEnableUrls.find((url) => url.includes(currentDomain)))
  ) {
    console.log("Should Not Capture");

    if (stopFunction) {
      handleStopReplayRecording();
      if (isCapturingDevtools) {
        stopRecordingDevTools({
          action: "stopDevtoolsCapture",
          recordDevTools: settings.devtoolsRecording,
        });
        isCapturingDevtools = false;
      }
    }
  }
};

const startRecordingDevTools = (message) => {
  isCapturingDevtools = true;
  injectScript(
    chrome.runtime.getURL("assets/crosscheck-devtools.js"),
    "body",
    () => {
      console.log("Should  start DevTools Recording");

      window.postMessage(
        {
          type: "FROM_EXTENSION",
          action: message.action,
          recordDevTools: message.recordDevTools,
        },
        "*"
      );
    }
  );
};

const stopRecordingDevTools = (message) => {
  window.postMessage(
    {
      type: "FROM_EXTENSION",
      action: message.action,
      recordDevTools: message.recordDevTools,
    },
    "*"
  );
};

/**
 * isCapturingDevtools = true
 *
 * checkForInstantRecordingInTab (tabId) =>
 *
 * /

/*
 * isCapturingDevtools = false
 *
 * shouldStopeCapturingDevtools (tabId) =>
 *
 * Should stop capturing if (instant replay is off OR OR instant Replay is on and current tab URL is not part of whitelisted domains) AND AND ( devtools capturing is off OR OR Devtools Capturing is On and no video recording is in progress )
 *
 */

/**
 * devtools = {}
 *
 * start storing url of the originated website along with the timestamp in each item.
 *
 * getInstantReplayDevtools (tabId) =>
 *
 * Iterate all consoles, networks, actions of the given tab, get replay time from redux and filter only last 2/3/5 minutes devtools data based on timestamp, and check if url in these objects is one of the whitelisted domain.
 *
 */

/**
 * // Helper fUNction
 *
 * devtools = {}
 * store new data in devtools
 *
 * check if screen recording is in progress. If yes, then just push the new data. if trimmed then filter the data based on the timestamp.
 * else if screen recording is not in progress. then it is coming from instant replay so, filter the previously stored data such that it should be in instant replay time ( 2/3/5 minutes ) and the URL of the event should be in our whitelisted domain.
 *
 *
 */

/**
 * Create Check Devtools
 *
 * if tabRecording then get devtools of the given Tab id and send it to the backend.
 * else if fullScreenRecording then get all devtools and send it to the backend.
 * else if instantReplay then get all devtools of the given Tab Id. then filter all consoles, networks, actions such that it timestamp is in instant replay time ( 2/3/5 minutes ) and URL is part of whitelisted Domains. && remove all devtools that are outside trimmed values in timestamp.
 *
 */

/**
 * After create-check API is done.
 * devtools = {}
 *
 * if instant replay is off. then clear devtools completely.
 * else if instant replay is on. Then remove all devtools where consoles, networks, actions, does not include a URL from our whitelisted domains list and also if URL does exists then delete these consoles, networks, actions if timestamp difference is more than instant replay time ( 2/3/5 minutes )
 *
 */
