import allActions, {
  addConsole,
  addTab,
  addUserAction,
  capturingState,
  setPauseRecording,
  setRecordingStartTime,
  setResumeRecording,
  updateNetworkRequest,
  recordNewEvent,
  setDeviceInfo,
} from "../store/actions";

import store from "../store/store";
import {
  platformInfoHandler,
  getInternetSpeedCategory,
  getBrowserInfo,
  getCurrentTabURL,
  sendSettingData as sendSettings,
  getSettingData as getSettings,
  checkChecks as checkChecksData,
  getPersonalInformation as getUserInformation,
  captureAndSendMessage,
  updateDeviceInfo as updateDeviceInformation,
  removeRecordingFromTabs,
  getGeolocationDetailsByApi,
} from "./helper-functions";
import { startDevtoolsCapture, stopDevtoolsCapture } from "./scripts";

export const receivingRequest = async (request) => {
  store.dispatch(updateNetworkRequest([...request.data]));
};

export const getAllDataFromModal = async () => {
  try {
    const device = await platformInfoHandler();
    const networkSpeed = getInternetSpeedCategory();
    const browser = getBrowserInfo();
    // const url = await getCurrentTabURL();
    return {
      ...(device && { device }),
      networkSpeed,
      browser,
      // ...(url && { url }),
    };
  } catch (error) {
    console.error(error);
  }
};

const scriptInjection = async (request, sender) => {
  store.dispatch(
    addTab({
      tabId: sender.tab.id,
      ...sender,
    })
  );

  return sender.tab.id;
};

const consolingLogs = async (request, sender) => {
  const timestamp = new Date().getTime();
  store.dispatch(
    addConsole({
      createdAt: timestamp,
      data: request.args,
      type: request.type,
      tabId: sender.tab.id,
    })
  );
  return;
};

const userActions = async (request, sender) => {
  const timestamp = new Date().getTime();
  store.dispatch(
    addUserAction({
      createdAt: timestamp,
      ...request.details,
      tabId: sender.tab.id,
    })
  );

  return;
};

const receivingResponseBody = async (request, sender) => {
  const recordToUpdate = store
    .getState()
    .networkRequests.findIndex(
      (x) =>
        x.method === request.method &&
        x.url === request.url &&
        x.tabId === sender.tab.id &&
        Math.abs(x.timeStamp - request.timeStamp) <= 1000
    );
  if (recordToUpdate) {
    // @ts-ignore
    store.getState()?.networkRequests?.[recordToUpdate]?.response =
      request?.responseText;
    return "Updated";
  }

  return "Record not found";
};

const showModalByType = async (request, sender) => {
  if (request.data.type === "startScreenRecording") {
    chrome.tabs.query(
      { active: true, currentWindow: true },
      async function (tabs) {
        store.dispatch(
          capturingState({
            isDelayed: true,
            delay: 3,
            type: "Recording",
          })
        );

        chrome.tabs.sendMessage(tabs[0].id, {
          action: "startRecordingTimer",
        });
      }
    );
    setTimeout(async () => {
      //@ts-ignore
      const existingContexts = await chrome.runtime.getContexts({});
      const offscreenDocument = existingContexts.find(
        (c) => c.contextType === "OFFSCREEN_DOCUMENT"
      );
      if (!offscreenDocument) {
        await chrome.offscreen.createDocument({
          url: "offscreen.html",
          //@ts-ignore
          reasons: ["USER_MEDIA"],
          justification: "Recording from chrome.tabCapture API",
        });
      }

      // Get the ID of the active tab dynamically
      chrome.tabs.query(
        { active: true, currentWindow: true },
        async function (tabs) {
          if (tabs.length > 0) {
            const windowId = tabs[0]?.windowId;
            const activeTabId = tabs[0]?.id;

            //@ts-ignore
            const streamId = await chrome.tabCapture.getMediaStreamId({
              targetTabId: activeTabId,
            });
            chrome.runtime.sendMessage({
              type: "start-recording",
              target: "offscreen",
              data: streamId,
              enableAudio: request.data.enableAudio,
            });
          } else {
            console.log("No active tabs found.");
          }
        }
      );
    }, 3000);
  } else if (request.data.type === "stopScreenRecording") {
    chrome.runtime.sendMessage({
      type: "stop-recording",
      target: "offscreen",
    });
  } else if (request.data.type === "discardScreenRecording") {
    chrome.runtime.sendMessage({
      type: "discard-recording",
      target: "offscreen",
    });
  } else if (request.data.type === "startFullScreenRecording") {
    //@ts-ignore
    const existingContexts = await chrome.runtime.getContexts({});
    const offscreenDocument = existingContexts.find(
      (c) => c.contextType === "OFFSCREEN_DOCUMENT"
    );
    if (!offscreenDocument) {
      await chrome.offscreen.createDocument({
        url: "offscreen.html",
        //@ts-ignore
        reasons: ["USER_MEDIA"],
        justification: "Recording from chrome.tabCapture API",
      });
    }

    chrome.runtime.sendMessage({
      type: "start-desktop-recording",
      target: "offscreen",
      enableAudio: request.data.enableAudio,
    });
  }
};

const screenshotAction = async (request, sender) => {
  // Query for active tab
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const activeTab = tabs[0];
      // If the tab is already loaded, capture screenshot and send message
      captureAndSendMessage(
        activeTab,
        request.data.type,
        request.data.delay,
        request?.data?.selectionDimensions,
        request?.data?.croppedImageUrl
      );
    }
  );
};

const sendSettingData = async (request, sender) => {
  return await sendSettings(request);
};

const getSettingData = async (request, sender) => {
  return await getSettings();
};

const checkChecks = async (request, sender) => {
  return await checkChecksData(request);
};

const saveVideo = async (request, sender) => {
  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const videoTimes = {
        recStartTime: store.getState().recordingStartTime,
        recEndTime: new Date().getTime(),
        pauseTimes: store.getState().pauseTimes,
        resumeTimes: store.getState().resumeTimes,
      };
      stopDevtoolsCapture(tabs[0].id);

      store.dispatch(
        capturingState({
          isRecording: false,
          isPaused: false,
          totalSeconds: 0,
          enableMic: false,
          isRecorded: true,
          captureTabId: tabs[0].id,
          videoURL: request?.data,
          type: "Recording",
        })
      );

      chrome.tabs.sendMessage(tabs[0].id, {
        action: request.action,
        data: request?.data,
        ...videoTimes,
      });
    }
  );
};

const saveVideoForTab = async (request, sender) => {
  console.log(request);
  const states = store.getState();

  const captureTabId = states.capturingState.captureTabId;

  const videoTimes = {
    recStartTime: store.getState().recordingStartTime,
    recEndTime: new Date().getTime(),
    pauseTimes: store.getState().pauseTimes,
    resumeTimes: store.getState().resumeTimes,
  };
  stopDevtoolsCapture(captureTabId);

  store.dispatch(
    capturingState({
      isRecording: false,
      isPaused: false,
      totalSeconds: 0,
      enableMic: false,
      isRecorded: true,
      captureTabId: captureTabId,
      videoURL: request?.data,
      type: "Recording",
    })
  );
  chrome.tabs.sendMessage(captureTabId, {
    action: "saveVideo",
    data: request?.data,
    ...videoTimes,
  });
};

const discardVideo = async (request, sender) => {
  await removeRecordingFromTabs();

  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      stopDevtoolsCapture(tabs[0].id);

      const initialState = {
        //for Recording
        isRecording: false,
        isPaused: false,
        isRecorded: false,
        totalSeconds: 0,
        enableMic: false,
        videoURL: "",
        captureTabId: 0,

        //universal
        isDelayed: false,
        delay: 0,
        type: "",

        //screenshot
        isSelecting: false,
        isCaptured: false,
        capturedUrl: "",
      };
      console.log({ initialState });
      store.dispatch(
        capturingState({
          initialState,
        })
      );
    }
  );
};

const recordingStarted = async (request) => {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    store.dispatch(setRecordingStartTime(new Date().getTime()));
    startDevtoolsCapture(tabs[0].id, request.mode, request.enableAudio);
  });
};

const toggleRecording = async (request, sender) => {
  if (
    store.getState().isScreenCaptureOn &&
    sender.tab.id === store.getState().recordingTabId
  ) {
    chrome.runtime.sendMessage(
      {
        type: "toggle-recording",
        target: "offscreen",
      },
      (res) => {
        if (res.status === "paused") {
          store.dispatch(setPauseRecording());
          store.dispatch(
            capturingState({
              isRecording: false,
              isPaused: true,
            })
          );
        } else {
          store.dispatch(setResumeRecording());
          store.dispatch(
            capturingState({
              isRecording: true,
              isPaused: false,
            })
          );
        }
      }
    );
  }
};

const toggleRecordingFromExtension = async (request, sender) => {
  const recordingTabId = store.getState().recordingTabId;
  return await chrome.tabs.sendMessage(recordingTabId, {
    action: "toggleRecording",
  });
};

const submitVideoFromExtension = async (request, sender) => {
  const recordingTabId = store.getState().recordingTabId;

  return await chrome.tabs.sendMessage(recordingTabId, {
    action: "submitVideo",
  });
};

const stopRecordingFromExtension = async (request, sender) => {
  const recordingTabId = store.getState().recordingTabId;
  await chrome.tabs.sendMessage(recordingTabId, {
    action: "stopRecording",
  });
};

const toggleAudioMic = async () => {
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

  const state = store.getState();
  const enableMic = state.capturingState.enableMic;
  console.log({ enableMic });

  store.dispatch(
    capturingState({
      enableMic: !enableMic,
    })
  );
};

const toggleMicFromExtension = async () => {
  const recordingTabId = store.getState().recordingTabId;
  await chrome.tabs.sendMessage(recordingTabId, {
    action: "audioPermission",
  });
};

const deleteRecordingFromExtension = async () => {
  chrome.runtime.sendMessage({
    type: "discard-recording",
    target: "offscreen",
  });
};

async function checkMicrophonePermission() {
  try {
    // Query the permission status for the microphone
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

const irregularEvents = async () => {
  return "Irregular Event received";
};

const dispatchStore = async (request) => {
  try {
    const res = store.dispatch(
      allActions[request.data.type](request.data.payload)
    );
    return res;
  } catch (error) {
    console.error(error);
    return "Action Failed";
  }
};

const getStore = async (request) => {
  try {
    const states = store.getState();
    return request.data.get ? states[request.data.get] : states;
  } catch (error) {
    console.error(error);
    return null;
  }
};

const recordInstantReplayEvent = (request, sender) => {
  store.dispatch(recordNewEvent(request.event, sender.tab.id));
};
const getPersonalInformation = async (request, sender) => {
  await getUserInformation();
};

const showInstantReplay = () => {
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const allEvents = store.getState().instantReplays[tabs[0].id];
      const replayDuration =
        store.getState()?.extensionSettings?.replayDuration;
      const replayDurationEvents =
        allEvents.filter(
          (event) =>
            event?.timestamp && event.timestamp <= replayDuration * 60 * 1000
        ) || [];
      chrome.tabs.sendMessage(tabs[0].id, {
        action: "showInstantReplayPlayer",
        data: replayDurationEvents,
      });
    }
  );
};

const updateDeviceInfo = async (request) => {
  const res = await updateDeviceInformation();
  return res;
};
const getGeolocationAgain = async (request) => {
  const res = await getGeolocationDetailsByApi();
  console.log(res);
  return res;
};

export default {
  recordInstantReplayEvent,
  showInstantReplay,
  scriptInjection,
  consolingLogs,
  userActions,
  receivingResponseBody,
  showModalByType,
  sendSettingData,
  getSettingData,
  checkChecks,
  saveVideo,
  saveVideoForTab,
  discardVideo,
  recordingStarted,
  irregularEvents,
  toggleRecording,
  toggleAudioMic,
  screenshotAction,
  dispatchStore,
  getStore,
  toggleRecordingFromExtension,
  stopRecordingFromExtension,
  toggleMicFromExtension,
  deleteRecordingFromExtension,
  submitVideoFromExtension,
  getPersonalInformation,
  updateDeviceInfo,
  getGeolocationAgain,
};
