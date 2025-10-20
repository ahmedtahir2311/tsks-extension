import {
  discardRecording,
  finishRecording,
  startTabRecording,
  toggleCam,
  toggleFloatingToolbar,
  toggleMic,
  togglePause,
} from "../../../store/actions";

import store from "../../../store/store";
import {
  getGeneralInfo,
  removeRecordingFromTabs,
} from "../../helper-functions";
import { closeOffscreenDocument } from "../../helpers/off-screen";
import { startDevtoolsCapture, stopDevtoolsCapture } from "../../scripts";
import { processTabsInfo } from "../devtools";
import { setInitiatorTab } from "../meta/meta.services";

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
  seconds = 0;
  clearInterval(intervalId);
  intervalId = null;
  chrome.runtime.sendMessage({
    type: "discard-recording",
    target: "offscreen",
  });
};

export const saveVideo = async (request, sender) => {
  if (intervalId) {
    seconds = 0;
    clearInterval(intervalId);
    intervalId = null;
  }

  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      await setInitiatorTab();
      stopDevtoolsCapture(tabs[0].id);
      const deviceInfo = await getGeneralInfo(tabs[0].id);

      store.dispatch(finishRecording(request?.data, deviceInfo));
      closeOffscreenDocument();
    }
  );
};

export const saveVideoForTab = async (request, sender) => {
  try {
    console.log("🎬 [BACKGROUND] saveVideoForTab called with request:", {
      hasData: !!request?.data,
      dataLength: request?.data?.length,
      dataType: typeof request?.data,
      dataPreview: request?.data?.substring(0, 100) + "..."
    });
    
    if (intervalId) {
      seconds = 0;
      clearInterval(intervalId);
      intervalId = null;
      console.log("🕐 [BACKGROUND] Cleared interval timer");
    }
    
    const states = store.getState();
    console.log("📊 [BACKGROUND] Current store state:", {
      initiatorTabId: states.initiatorTabId,
      extensionState: states.extensionState,
      recordingState: states.recording
    });

    const initiatorTabId = states.initiatorTabId;
    console.log("🎯 [BACKGROUND] Initiator tab ID:", initiatorTabId);

    stopDevtoolsCapture(initiatorTabId);
    console.log("🛑 [BACKGROUND] Stopped devtools capture");

    const deviceInfo = await getGeneralInfo(initiatorTabId);
    console.log("📱 [BACKGROUND] Device info:", deviceInfo);

    console.log("💾 [BACKGROUND] Dispatching finishRecording with video data...");
    console.log("📹 [BACKGROUND] Video data details:", {
      hasVideo: !!request?.data,
      videoLength: request?.data?.length,
      videoType: typeof request?.data,
      videoStart: request?.data?.substring(0, 50),
      videoEnd: request?.data?.substring(request?.data?.length - 50)
    });
    
    store.dispatch(finishRecording(request?.data, deviceInfo));
    console.log("✅ [BACKGROUND] finishRecording dispatched successfully");
    
    // Verify the data was stored
    const newState = store.getState();
    console.log("🔍 [BACKGROUND] Store after dispatch:", {
      capturedSource: newState.captured?.source ? "EXISTS" : "EMPTY",
      capturedSourceLength: newState.captured?.source?.length,
      capturedType: newState.captured?.type
    });
    
    console.log("📄 [BACKGROUND] Closing offscreen document...");
    closeOffscreenDocument();
    console.log("🎉 [BACKGROUND] saveVideoForTab completed - modal should be triggered!");
    
  } catch (error) {
    console.error("❌ [BACKGROUND] Error Saving Video for Tab:", error);
    console.error("❌ [BACKGROUND] Error details:", {
      message: error.message,
      stack: error.stack,
      request: request
    });
  }
};

export const discardVideo = async (request, sender) => {
  if (intervalId) {
    seconds = 0;
    clearInterval(intervalId);
    intervalId = null;
  }
  store.dispatch(discardRecording());

  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      stopDevtoolsCapture(tabs[0].id);
    }
  );

  closeOffscreenDocument();
};

export const recordingStarted = async (request, sender) => {
  console.log("🎬 [BACKGROUND] recordingStarted called with:", request);
  
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      console.log("🎯 [BACKGROUND] Starting recording for tab:", request.activeTabId || tabs[0].id);
      
      startDevtoolsCapture(
        request.mode === "currentTab" ? request.activeTabId : tabs[0].id
      );

      const recordingPreview = await chrome.tabs.captureVisibleTab({
        format: "png",
      });

      console.log("📸 [BACKGROUND] Captured recording preview");
      console.log("💾 [BACKGROUND] Dispatching startTabRecording with mode:", request.mode);
      store.dispatch(startTabRecording(request.mode, recordingPreview));
      console.log("✅ [BACKGROUND] startTabRecording dispatched");

      processTabsInfo(
        request.mode === "currentTab" ? request.activeTabId : tabs[0].id
      );

      screenRecordingTime();
    }
  );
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

        chrome.tabs.query({}, async function (tabs) {
          tabs.forEach((tab) => {
            stopDevtoolsCapture(tab.id);
          });
        });
      } else {
        store.dispatch(togglePause(false));
        const isCurrentTab = store.getState().recording.mode === "currentTab";
        if (isCurrentTab) {
          startDevtoolsCapture(store.getState().initiatorTabId, true);
        } else {
          chrome.tabs.query({}, async function (tabs) {
            tabs.forEach((tab) => {
              startDevtoolsCapture(tab.id);
            });
          });
        }

        screenRecordingTime();
      }
    }
  );
};

export const toggleAudioMic = async () => {
  const micPerm = await checkMicrophonePermission();
  if (!micPerm) {
    // chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    //   if (tabs[0]?.id) {
    //     chrome.tabs.sendMessage(tabs[0].id, {
    //       type: "SHOW_TOAST",
    //       action: "SHOW_TOAST",
    //       message: "Microphone permission is required!",
    //     });
    //   }
    // });

    /// CHange here
    chrome.tabs.create({
      url: chrome.runtime.getURL("permissions.html"),
    });
  } else {
    chrome.runtime.sendMessage({
      type: "toggle-audio-mic",
      target: "offscreen",
    });
    store.dispatch(toggleMic(!store.getState().recording.isMuted));
  }
};

export const toggleVideoCam = async () => {
  store.dispatch(toggleCam(!store.getState().recording.showCam));
};

export const toggleFloatingToolbarState = async (value?: boolean) => {
  store.dispatch(toggleFloatingToolbar(value));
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

export const getInitialSeconds = () => {
  const startTime = store.getState().recording.startTime;
  const pauseTimes = store.getState().recording.pauseTimes;
  const resumeTimes = store.getState().recording.resumeTimes;

  const seconds = calculateActiveSeconds(startTime, pauseTimes, resumeTimes);

  return seconds;
};

export const screenRecordingTime = (status = "playing") => {
  const startTime = store.getState().recording.startTime;
  const initiatorTabId = store.getState().initiatorTabId;
  const recordingMode = store.getState().recording.mode;
  const pauseTimes = store.getState().recording.pauseTimes;
  const resumeTimes = store.getState().recording.resumeTimes;

  const broadcastRecordingTime = (tabId, seconds) => {
    if (!tabId || tabId === -1) return;

    if (recordingMode === "fullScreen") {
      //Note: in case of Full screen it must send seconds to all tabs
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const currentTab = tabs[0]?.id;
        if (!currentTab || currentTab === -1) return;
        chrome.tabs.sendMessage(currentTab, {
          action: "recordingTime",
          seconds,
        });

        chrome.runtime.sendMessage({
          action: "recordingTime",
          seconds,
        });
      });
    } else {
      chrome.tabs.sendMessage(tabId, {
        action: "recordingTime",
        seconds,
      });
      chrome.runtime.sendMessage({
        action: "recordingTime",
        seconds,
      });
    }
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
