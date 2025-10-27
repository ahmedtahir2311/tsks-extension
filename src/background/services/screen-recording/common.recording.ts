import {
  discardRecording,
  finishRecording,
  saveChunk,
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

// export const saveVideoForTab = async (request, sender) => {
//   try {
//     console.log("saveVideoForTab", request);
//     if (intervalId) {
//       seconds = 0;
//       clearInterval(intervalId);
//       intervalId = null;
//     }
//     const states = store.getState();

//     const initiatorTabId = states.initiatorTabId;

//     stopDevtoolsCapture(initiatorTabId);

//     const deviceInfo = await getGeneralInfo(initiatorTabId);
//     console.log("request.data", request.data);
//     const blob = await fetch(request.data).then(r => r.blob());
//     console.log("blob", blob);

//     // URL.revokeObjectURL(request.data);
//     console.log("blob", blob);
//     store.dispatch(finishRecording(blob, deviceInfo));
//     closeOffscreenDocument();
//   } catch (error) {
//     console.error("Error Saving Video for Tab ", error);
//   }
// };

let receivedChunks = [];
export const saveVideoForTab = async (request, sender) => {
  try {
    if (intervalId) {
      seconds = 0;
      clearInterval(intervalId);
      intervalId = null;
    }
    const states = store.getState();

    const initiatorTabId = states.initiatorTabId;

    stopDevtoolsCapture(initiatorTabId);

    const deviceInfo = await getGeneralInfo(initiatorTabId);
    receivedChunks[request.index] = request.chunk;
    if (receivedChunks.filter(Boolean).length === request.total) {
      store.dispatch(finishRecording(request.total, deviceInfo));

      // ============================================
      // OLD LOGIC: Store chunks in Redux for UI to reconstruct
      // Commented out in favor of streaming approach
      // ============================================
      // receivedChunks.filter(Boolean).forEach((chunk, i) => {
      //   store.dispatch(saveChunk(chunk, i));
      // });

      // ============================================
      // NEW LOGIC: Reconstruct video blob and create stream URL
      // Similar to how bubble.html/bubble.js handles video streaming
      // ============================================
      const allChunks = receivedChunks.filter(Boolean);
      console.log(`[saveVideoForTab] Reconstructing video from ${allChunks.length} chunks`);
      
      // Decode chunks to binary
      const binaryParts = allChunks.map((chunk) => {
        const base64 = chunk.split(',')[1];
        const binary = atob(base64);
        const len = binary.length;
        const bytes = new Uint8Array(len);
        for (let j = 0; j < len; j++) bytes[j] = binary.charCodeAt(j);
        return bytes;
      });

      // Merge chunks
      const totalLength = binaryParts.reduce((acc, arr) => acc + arr.length, 0);
      const merged = new Uint8Array(totalLength);
      let offset = 0;
      for (const bytes of binaryParts) {
        merged.set(bytes, offset);
        offset += bytes.length;
      }

      // Create blob and object URL (stream URL)
      const blob = new Blob([merged], { type: 'video/webm' });
      const streamUrl = URL.createObjectURL(blob);
      
      console.log(`[saveVideoForTab] Video stream URL created: ${streamUrl.slice(0, 100)}...`);
      
      // Send stream URL to injected UI
      chrome.tabs.sendMessage(initiatorTabId, {
        action: "videoStreamReady",
        streamUrl: streamUrl,
        total: request.total
      });

      receivedChunks = []; // clear
      closeOffscreenDocument();
    }
  } catch (error) {
    console.error("Error Saving Video for Tab ", error);
  } finally {
    closeOffscreenDocument();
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
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      startDevtoolsCapture(
        request.mode === "currentTab" ? request.activeTabId : tabs[0].id
      );

      const recordingPreview = await chrome.tabs.captureVisibleTab({
        format: "png",
      });

      store.dispatch(startTabRecording(request.mode, recordingPreview));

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
