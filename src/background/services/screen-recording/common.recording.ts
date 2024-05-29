import {
  finishRecording,
  startTabRecording,
  toggleMic,
  togglePause,
} from "../../../store/actions";

import store from "../../../store/store";
import { removeRecordingFromTabs } from "../../helper-functions";
import { startDevtoolsCapture, stopDevtoolsCapture } from "../../scripts";

let seconds = 0;
let intervalId;
export const stopScreenRecording = (request, sender) => {
  seconds = 0;
  clearInterval(intervalId);
  intervalId = null;
  chrome.runtime.sendMessage({
    type: "stop-recording",
    target: "offscreen",
  });
};

export const discardScreenRecording = (request, sender) => {
  chrome.runtime.sendMessage({
    type: "discard-recording",
    target: "offscreen",
  });
};

export const saveVideo = async (request, sender) => {
  const videoTimes = {
    recStartTime: store.getState().recording.startTime,
    recEndTime: new Date().getTime(),
    pauseTimes: store.getState().recording.pauseTimes,
    resumeTimes: store.getState().recording.resumeTimes,
  };

  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      stopDevtoolsCapture(tabs[0].id);

      store.dispatch(finishRecording(request?.data));

      chrome.tabs.sendMessage(tabs[0].id, {
        action: request.action,
        data: request?.data,
        ...videoTimes,
      });
    }
  );
};

export const saveVideoForTab = async (request, sender) => {
  const states = store.getState();

  const initiatorTabId = states.initiatorTabId;

  stopDevtoolsCapture(initiatorTabId);

  store.dispatch(finishRecording(request?.data));
};

export const discardVideo = async (request, sender) => {
  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      stopDevtoolsCapture(tabs[0].id);
    }
  );
};

export const recordingStarted = async (request) => {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    store.dispatch(startTabRecording(request.mode));

    screenRecordingTime();

    startDevtoolsCapture(
      request.mode === "tabRecording" ? request.activeTabId : tabs[0].id
    );
  });
};

const broadcastRecordingTime = () => {
  const { isMuted, isPaused } = store.getState().recording;

  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, {
        action: "toolbarChange",
        isMuted,
        isPaused,
      });
      chrome.runtime.sendMessage({
        action: "toolbarChange",
        isMuted,
        isPaused,
      });
    });
  });
};

export const toggleRecording = async (request, sender) => {
  chrome.runtime.sendMessage(
    {
      type: "toggle-recording",
      target: "offscreen",
    },
    (res) => {
      if (res?.status === "paused") {
        store.dispatch(togglePause(true));
        screenRecordingTime("paused");
      } else {
        store.dispatch(togglePause(false));
        screenRecordingTime();
      }
      broadcastRecordingTime();
    }
  );
};

export const toggleAudioMic = async () => {
  const micPerm = await checkMicrophonePermission();
  if (!micPerm) {
    chrome.tabs.create({
      url: chrome.runtime.getURL("permissions.html"),
    });
  }
  chrome.runtime.sendMessage({
    type: "toggle-audio-mic",
    target: "offscreen",
  });
  store.dispatch(toggleMic(!store.getState().recording.isMuted));
  broadcastRecordingTime();
};

async function checkMicrophonePermission() {
  try {
    // @ts-ignore
    const result = await navigator.permissions.query({ name: "microphone" });

    if (result.state === "granted") {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error("Error checking microphone permission:", error);
    return false;
  }
}

// export const getInitialSeconds = () => {
//   const startTime = store.getState().recording.startTime;
//   const initiatorTabId = store.getState().initiatorTabId;
//   const pauseTimes = store.getState().recording.pauseTimes;
//   const resumeTimes = store.getState().recording.resumeTimes;

//   const seconds = calculateActiveSeconds(startTime, pauseTimes, resumeTimes);

//   return seconds;
// };

export const screenRecordingTime = (status = "playing") => {
  const startTime = store.getState().recording.startTime;
  const initiatorTabId = store.getState().initiatorTabId;
  const pauseTimes = store.getState().recording.pauseTimes;
  const resumeTimes = store.getState().recording.resumeTimes;

  const broadcastRecordingTime = (tabId, seconds) => {
    chrome.tabs.sendMessage(tabId, {
      action: "recordingTime",
      seconds,
    });
    chrome.runtime.sendMessage({
      action: "recordingTime",
      seconds,
    });
  };

  const calculateAndBroadcast = () => {
    seconds = calculateActiveSeconds(startTime, pauseTimes, resumeTimes);
    broadcastRecordingTime(initiatorTabId, seconds);
  };

  if (status === "playing") {
    if (!intervalId) {
      intervalId = setInterval(calculateAndBroadcast, 1000);
    }
  } else if (status === "paused") {
    clearInterval(intervalId);
    intervalId = null;
  }

  // Initial calculation and broadcast
  calculateAndBroadcast();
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
