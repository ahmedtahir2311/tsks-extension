import {
  discardRecording,
  finishRecording,
  startTabRecording,
  toggleCam,
  toggleFloatingToolbar,
  toggleMic,
  togglePause,
} from '../../../store/actions';

import store from '../../../store/store';
import {
  getGeneralInfo,
  removeRecordingFromTabs,
} from '../../helper-functions';
import { closeOffscreenDocument } from '../../helpers/off-screen';
import { startDevtoolsCapture, stopDevtoolsCapture } from '../../scripts';
import { processTabsInfo } from '../devtools';
import { setInitiatorTab } from '../meta/meta.services';

// IndexedDB configuration for clearing
const DB_NAME = 'VideoRecordingDB';
const DB_VERSION = 1;
const STORE_NAME = 'videoChunks';

// Initialize IndexedDB
const initDB = async () => {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};

// Clear video chunks from IndexedDB
const clearVideoChunks = async () => {
  const db = await initDB();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    request.onsuccess = () => {
      console.log('IndexedDB video chunks cleared');
      resolve();
    };
    request.onerror = () => reject(request.error);

    // Close connection when transaction completes
    transaction.oncomplete = () => {
      db.close();
    };
    transaction.onerror = () => {
      db.close();
    };
  });
};

let seconds = 0;
let intervalId;
export const stopScreenRecording = (request, sender) => {
  seconds = 0;
  clearInterval(intervalId);
  intervalId = null;
  chrome.runtime.sendMessage({
    type: 'stop-recording',
    target: 'offscreen',
  });
};

export const discardScreenRecording = (request, sender) => {
  seconds = 0;
  clearInterval(intervalId);
  intervalId = null;
  chrome.runtime.sendMessage({
    type: 'discard-recording',
    target: 'offscreen',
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
    if (intervalId) {
      seconds = 0;
      clearInterval(intervalId);
      intervalId = null;
    }
    const states = store.getState();

    const initiatorTabId = states.initiatorTabId;

    stopDevtoolsCapture(initiatorTabId);

    const deviceInfo = await getGeneralInfo(initiatorTabId);

    store.dispatch(finishRecording(request?.data, deviceInfo));
    closeOffscreenDocument();
  } catch (error) {
    console.error('Error Saving Video for Tab ', error);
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

  // Clear IndexedDB directly without reopening offscreen
  try {
    await clearVideoChunks();
    console.log('IndexedDB cleared on discard');
  } catch (error) {
    console.error('Error clearing IndexedDB on discard:', error);
  }

  closeOffscreenDocument();
};

export const recordingStarted = async (request, sender) => {
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      startDevtoolsCapture(
        request.mode === 'currentTab' ? request.activeTabId : tabs[0].id
      );

      const recordingPreview = await chrome.tabs.captureVisibleTab({
        format: 'png',
      });

      store.dispatch(startTabRecording(request.mode, recordingPreview));

      processTabsInfo(
        request.mode === 'currentTab' ? request.activeTabId : tabs[0].id
      );

      screenRecordingTime();
    }
  );
};

export const toggleRecording = async (request, sender) => {
  chrome.runtime.sendMessage(
    {
      type: 'toggle-recording',
      target: 'offscreen',
    },
    (res) => {
      if (res?.status === 'paused') {
        store.dispatch(togglePause(true));
        screenRecordingTime('paused');

        chrome.tabs.query({}, async function (tabs) {
          tabs.forEach((tab) => {
            stopDevtoolsCapture(tab.id);
          });
        });
      } else {
        store.dispatch(togglePause(false));
        const isCurrentTab = store.getState().recording.mode === 'currentTab';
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
    /// CHange here
    chrome.tabs.create({
      url: chrome.runtime.getURL('permissions.html'),
    });
  } else {
    chrome.runtime.sendMessage({
      type: 'toggle-audio-mic',
      target: 'offscreen',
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
    const result = await navigator.permissions.query({ name: 'microphone' });

    if (result.state === 'granted') {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error('Error checking microphone permission:', error);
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

export const screenRecordingTime = (status = 'playing') => {
  const startTime = store.getState().recording.startTime;
  const initiatorTabId = store.getState().initiatorTabId;
  const recordingMode = store.getState().recording.mode;
  const pauseTimes = store.getState().recording.pauseTimes;
  const resumeTimes = store.getState().recording.resumeTimes;

  const broadcastRecordingTime = (tabId, seconds) => {
    if (!tabId || tabId === -1) return;

    if (recordingMode === 'fullScreen') {
      //Note: in case of Full screen it must send seconds to all tabs
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const currentTab = tabs[0]?.id;
        if (!currentTab || currentTab === -1) return;
        chrome.tabs.sendMessage(currentTab, {
          action: 'recordingTime',
          seconds,
        });

        chrome.runtime.sendMessage({
          action: 'recordingTime',
          seconds,
        });
      });
    } else {
      chrome.tabs.sendMessage(tabId, {
        action: 'recordingTime',
        seconds,
      });
      chrome.runtime.sendMessage({
        action: 'recordingTime',
        seconds,
      });
    }
  };

  const calculateAndBroadcast = () => {
    seconds = calculateActiveSeconds(startTime, pauseTimes, resumeTimes);
    broadcastRecordingTime(initiatorTabId, seconds);
  };

  if (status === 'playing') {
    if (!intervalId) {
      intervalId = setInterval(calculateAndBroadcast, 1000);
    }
  } else if (status === 'paused') {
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
