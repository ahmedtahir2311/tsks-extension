import {
  // clearConsoles,
  // clearNetworkRequests,
  clearPauseRecording,
  clearResumeRecording,
  // clearUserActions,
  setRecordingStartTime,
  setRecordingTabId,
  setScreenCaptureOn,
  setRecordingMode,
  capturingState,
  clearDevtools,
  clearTabs,
} from "../store/actions";
import store from "../store/store";

import {
  processRequestDetails,
  processResponseDetails,
  updateRequestHeaders,
} from "./helper-functions";

let networkListeners = {};

export function startDevtoolsCapture(tabId, mode, enableAudio = false) {
  const states = store.getState();
  const recordingToolbar = states.extensionSettings.recordingToolbar;
  const isPaused = states.capturingState.isPaused;
  const enableMic = states.capturingState.enableMic;
  const enableVideoStream = states.capturingState.enableVideoStream;
  const recordDevtools = states.extensionSettings.devtoolsRecording;

  if (!store.getState().isScreenCaptureOn) {
    store.dispatch(setScreenCaptureOn(true));
    if (mode) store.dispatch(setRecordingMode(mode));
    store.dispatch(setRecordingTabId(null));
    // store.dispatch(clearConsoles());
    // store.dispatch(clearNetworkRequests());
    // store.dispatch(clearUserActions());
    store.dispatch(clearDevtools());
    store.dispatch(clearTabs());
    if (recordDevtools) {
      networkListeners = captureNetworkRequests();
    }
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
      enableMic: enableMic,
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
      enableAudio: enableMic,
      recordingToolbar: recordingToolbar,
      enableVideoStream,
    },
  });
  if (recordDevtools) {
    chrome.tabs.sendMessage(tabId, {
      action: "startDevtoolsCapture",
      recordDevtools,
    });
  }
}

export function stopDevtoolsCapture(tabId) {
  const states = store.getState();

  const recordDevtools = states.extensionSettings.devtoolsRecording;

  store.dispatch(setRecordingMode(null));
  store.dispatch(setRecordingStartTime(null));
  store.dispatch(clearPauseRecording());
  store.dispatch(clearResumeRecording());
  store.dispatch(setScreenCaptureOn(false));
  if (recordDevtools) {
    removeNetworkRequestListeners(networkListeners);

    chrome.tabs.sendMessage(tabId, {
      action: "stopDevtoolsCapture",
      recordDevtools,
    });
  }
}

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

export const captureNetworkRequests = () => {
  const tabRequests = {};
  // References to the listeners
  const listeners = {
    onBeforeRequestListener: null,
    onBeforeSendHeadersListener: null,
    onCompletedListener: null,
  };

  listeners.onBeforeRequestListener = (requestDetails) => {
    if (
      store.getState().isScreenCaptureOn &&
      store.getState().recordingTabId === requestDetails.tabId
    ) {
      const { tabId } = requestDetails;
      requestDetails.startTime = new Date().getTime();

      if (tabId !== -1) {
        if (!tabRequests[tabId]) {
          tabRequests[tabId] = [];
        }

        processRequestDetails(tabRequests[tabId], requestDetails);
      }
    }
  };

  listeners.onBeforeSendHeadersListener = (requestDetails) => {
    if (
      store.getState().isScreenCaptureOn &&
      store.getState().recordingTabId === requestDetails.tabId
    ) {
      const { tabId } = requestDetails;

      if (tabId !== -1) {
        updateRequestHeaders(tabRequests[tabId], requestDetails);
      }
    }
  };

  listeners.onCompletedListener = async (responseDetails) => {
    if (
      store.getState().isScreenCaptureOn &&
      store.getState().recordingTabId === responseDetails.tabId
    ) {
      const { tabId } = responseDetails;

      if (tabId !== -1) {
        await processResponseDetails(tabRequests[tabId], responseDetails);
      }
    }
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
