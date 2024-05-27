import {
  clearPauseRecording,
  clearResumeRecording,
  setRecordingStartTime,
  setRecordingTabId,
  setScreenCaptureOn,
  setRecordingMode,
  capturingState,
  clearDevtools,
} from "../store/actions";
import store from "../store/store";
import localStorage from "../utils/localstorage";

import {
  processRequestDetails,
  processResponseDetails,
  shouldClearDevtools,
  updateRequestHeaders,
} from "./helper-functions";

let networkListeners = {};

export async function startDevtoolsCapture(tabId, mode) {
  const states = store.getState();
  const settings: any = await localStorage.get("settings");

  const isPaused = states.capturingState.isPaused;

  const recordDevTools = settings?.devtoolsRecording;
  const recordingToolbar = settings?.recordingToolbar;

  if (!store.getState().isScreenCaptureOn) {
    store.dispatch(setScreenCaptureOn(true));
    if (mode) store.dispatch(setRecordingMode(mode));
    store.dispatch(setRecordingTabId(null));

    shouldClearDevtools();

    networkListeners = recordDevTools ? await captureNetworkRequests() : {};
  }

  store.dispatch(setRecordingTabId(tabId));
  const totalSeconds = calculateActiveSeconds(
    store.getState().recordingStartTime,
    store.getState().pauseTimes,
    store.getState().resumeTimes
  );

  store.dispatch(
    capturingState({
      isRecording: isPaused ? false : true,
      captureTabId: tabId,
      delay: 0,
      isDelayed: false,
      type: "Recording",
    })
  );

  chrome.tabs.sendMessage(tabId, {
    action: "recordingStarted",
    data: {
      initialSeconds: totalSeconds,
      initialIsActive: store.getState().isRecording,
      recordingToolbar: recordingToolbar,
    },
  });

  chrome.tabs.sendMessage(tabId, {
    action: "startDevtoolsCapture",
    recordDevTools,
  });
}

export async function stopDevtoolsCapture(tabId) {
  const settings: any = await localStorage.get("settings");
  const recordDevTools = settings.devtoolsRecording;
  recordDevTools && removeNetworkRequestListeners(networkListeners);
  store.dispatch(setRecordingMode(null));
  store.dispatch(setRecordingStartTime(null));
  store.dispatch(clearPauseRecording());
  store.dispatch(clearResumeRecording());
  store.dispatch(setScreenCaptureOn(false));
  chrome.tabs.sendMessage(tabId, {
    action: "stopDevtoolsCapture",
    recordDevTools,
  });
}

export const shouldStopRecordingDevTools = async (tabId) => {
  const states = store.getState();
  const settings: any = (await localStorage.get("settings")) || {};
  const tab = await chrome.tabs.get(tabId);
  let currentDomain = tab.url;

  const isRecording = states.isRecording;

  if (
    !settings.instantReplay ||
    (settings.instantReplay &&
      !settings.alwaysEnableUrls.some((url) => url.includes(currentDomain)) &&
      (!settings.devtoolsRecording ||
        (settings.devtoolsRecording && !isRecording)))
  ) {
    console.log("I am calling to Stop Recording");
    stopDevtoolsCapture(tabId);
  } else {
    console.log(
      "Stop Recording is Called But due to instant Replay it is Happening"
    );
  }
};

function calculateActiveSeconds(
  startTimeStamp,
  pauseTimestamps,
  resumeTimestamps
) {
  if (!startTimeStamp) {
    return 0;
  }
  // Convert start timestamp to a Date object if it's not already
  const startTime = new Date(startTimeStamp).getTime();

  // Return 0 if the start timestamp is invalid
  if (isNaN(startTime)) {
    return 0;
  }

  let totalPausedTime = 0; // Initialize total paused time
  // Calculate total paused time
  for (let i = 0; i < pauseTimestamps.length; i++) {
    const pauseTime = new Date(pauseTimestamps[i]).getTime();
    // Use the corresponding resume time or the current time if there's no corresponding resume time
    const resumeTime = resumeTimestamps[i]
      ? new Date(resumeTimestamps[i]).getTime()
      : Date.now();

    totalPausedTime += resumeTime - pauseTime; // Accumulate total paused time
  }

  // Calculate the total active time
  const currentTime = Date.now(); // Or replace with an end timestamp if you have one
  const totalActiveTimeInSeconds = Math.round(
    (currentTime - startTime - totalPausedTime) / 1000
  );

  return totalActiveTimeInSeconds;
}

export const captureNetworkRequests = async () => {
  const tabRequests = {};
  // References to the listeners

  //add a check to check the setting to only allow those request whose base URL is added in Enabled Url in case of instant Replay

  const listeners = {
    onBeforeRequestListener: null,
    onBeforeSendHeadersListener: null,
    onCompletedListener: null,
  };

  listeners.onBeforeRequestListener = (requestDetails) => {
    // if (
    //   store.getState().isScreenCaptureOn &&
    //   store.getState().recordingTabId === requestDetails.tabId
    // ) {
    const { tabId } = requestDetails;
    requestDetails.startTime = new Date().getTime();

    if (tabId !== -1) {
      if (!tabRequests[tabId]) {
        tabRequests[tabId] = [];
      }

      processRequestDetails(tabRequests[tabId], requestDetails);
    }
    // }
  };

  listeners.onBeforeSendHeadersListener = (requestDetails) => {
    // if (
    //   store.getState().isScreenCaptureOn &&
    //   store.getState().recordingTabId === requestDetails.tabId
    // ) {
    const { tabId } = requestDetails;

    if (tabId !== -1) {
      updateRequestHeaders(tabRequests[tabId], requestDetails);
    }
    // }
  };

  listeners.onCompletedListener = async (responseDetails) => {
    // if (
    //   store.getState().isScreenCaptureOn &&
    //   store.getState().recordingTabId === responseDetails.tabId
    // ) {
    const { tabId } = responseDetails;

    if (tabId !== -1) {
      await processResponseDetails(tabRequests[tabId], responseDetails);
    }
    // }
  };

  chrome.webRequest.onBeforeRequest.addListener(
    listeners.onBeforeRequestListener,
    { urls: ["<all_urls>"] },
    ["requestBody", "extraHeaders"]
  );

  chrome.webRequest.onBeforeSendHeaders.addListener(
    listeners.onBeforeSendHeadersListener,
    { urls: ["<all_urls>"] },
    ["requestHeaders", "extraHeaders"]
  );

  chrome.webRequest.onCompleted.addListener(
    listeners.onCompletedListener,
    { urls: ["<all_urls>"] },
    ["responseHeaders"]
  );

  return listeners;
};

export const removeNetworkRequestListeners = (listeners) => {
  console.log(" i should Stop listening to networks", listeners);
  if (listeners.onBeforeRequestListener) {
    chrome.webRequest.onBeforeRequest.removeListener(
      listeners.onBeforeRequestListener
    );
  }
  if (listeners.onBeforeSendHeadersListener) {
    chrome.webRequest.onBeforeSendHeaders.removeListener(
      listeners.onBeforeSendHeadersListener
    );
  }
  if (listeners.onCompletedListener) {
    chrome.webRequest.onCompleted.removeListener(listeners.onCompletedListener);
  }
};
