import {
  clearConsoles,
  clearNetworkRequests,
  clearPauseRecording,
  clearResumeRecording,
  clearUserActions,
  setRecordingStartTime,
  setRecordingTabId,
  setScreenCaptureOn,
  setRecordingMode,
  capturingState,
} from "../store/actions";
import store from "../store/store";
import {
  captureNetworkRequests,
  removeNetworkRequestListeners,
} from "./listeners";

let networkListeners = {};

export function startDevtoolsCapture(tabId, mode, enableAudio = false) {
  if (!store.getState().isScreenCaptureOn) {
    store.dispatch(setScreenCaptureOn(true));
    if (mode) store.dispatch(setRecordingMode(mode));
    store.dispatch(setRecordingTabId(null));
    store.dispatch(clearConsoles());
    store.dispatch(clearNetworkRequests());
    store.dispatch(clearUserActions());
    networkListeners = captureNetworkRequests();
  }

  store.dispatch(setRecordingTabId(tabId));
  const totalSeconds = calculateActiveSeconds(
    store.getState().recordingStartTime,
    store.getState().pauseTimes,
    store.getState().resumeTimes
  );

  const states = store.getState();

  const isPaused = states.capturingState.isPaused;
  const enableMic = states.capturingState.enableMic;

  store.dispatch(
    capturingState({
      isRecording: isPaused ? false : true,
      captureTabId: tabId,
      totalSeconds: totalSeconds,
      enableMic: enableMic,
      delay: 0,
      isDelayed: false,
      type: "Recording",
    })
  );

  console.log({ isPaused, enableMic });

  chrome.tabs.sendMessage(tabId, {
    action: "recordingStarted",
    data: {
      initialSeconds: totalSeconds,
      initialIsActive: store.getState().isRecording,
      enableAudio: enableMic,
    },
  });
  chrome.tabs.sendMessage(tabId, { action: "startDevtoolsCapture" });
}

export function stopDevtoolsCapture(tabId) {
  removeNetworkRequestListeners(networkListeners);
  store.dispatch(setRecordingMode(null));
  store.dispatch(setRecordingStartTime(null));
  store.dispatch(clearPauseRecording());
  store.dispatch(clearResumeRecording());
  store.dispatch(setScreenCaptureOn(false));
  chrome.tabs.sendMessage(tabId, { action: "stopDevtoolsCapture" });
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
