import {
  addConsole,
  addTab,
  addUserAction,
  setPauseRecording,
  setRecordingStartTime,
  setResumeRecording,
  updateNetworkRequest,
} from '../store/actions';
import store from '../store/store';
import {
  platformInfoHandler,
  getInternetSpeedCategory,
  getBrowserInfo,
  getCurrentTabURL,
  sendSettingData as sendSettings,
  getSettingData as getSettings,
  checkChecks as checkChecksData,
  captureAndSendMessage,
} from './helper-functions';
import { startDevtoolsCapture, stopDevtoolsCapture } from './scripts';

export const receivingRequest = async (request) => {
  store.dispatch(updateNetworkRequest([...request.data]));
};

export const getMetaInfo = async (sender) => {
  const existingTabData: any =
    store.getState().tabs.find((t) => t.tabId === sender.tab.id) || {};
  return existingTabData;
};

export const getAllDataFromModal = async () => {
  const device = await platformInfoHandler();
  const networkSpeed = getInternetSpeedCategory();
  const browser = getBrowserInfo();
  const url = await getCurrentTabURL();
  return {
    device,
    networkSpeed,
    browser,
    url,
  };
};

const scriptInjection = async (request, sender) => {
  if (store.getState().tabs.find((t) => t.tabId === sender.tab.id))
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
    store.getState().networkRequests[recordToUpdate].response =
      request.responseText;
    return 'Updated';
  }

  return 'Record not found';
};

const showModalByType = async (request, sender) => {
  if (request.data.type === 'startScreenRecording') {
    chrome.tabs.query(
      { active: true, currentWindow: true },
      async function (tabs) {
        // chrome.tabs.sendMessage(tabs[0].id, {
        //   action: 'startScreenTimer',
        // });

        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: () => {
            console.log('startScreenTimer');

            function injectIframe() {
              const iframe = document.createElement('iframe');
              iframe.style.position = 'fixed';
              iframe.style.top = '50%';
              iframe.style.left = '50%';
              iframe.style.transform = 'translate(-50%, -50%)';
              iframe.style.height = '80%';
              iframe.style.width = '60%';
              iframe.style.border = '0';
              iframe.style.zIndex = '10000';
              iframe.style.colorScheme = 'auto';
              iframe.style.background = 'transparent'; // Set iframe background to transparent
              iframe.allowTransparency = 'true'; // Ensure older browsers handle transparency
              iframe.style.backgroundColor = 'transparent';

              iframe.src =
                chrome.runtime.getURL('index.html') + '#/screen-timer'; // for HashRouter

              document.body.appendChild(iframe);
            }

            if (!window.frameInjected) {
              injectIframe();
              window.frameInjected = true;
            }
          },
        });
      }
    );
    // setTimeout(async () => {
    //   //@ts-ignore
    //   const existingContexts = await chrome.runtime.getContexts({});
    //   const offscreenDocument = existingContexts.find(
    //     (c) => c.contextType === 'OFFSCREEN_DOCUMENT'
    //   );
    //   if (!offscreenDocument) {
    //     await chrome.offscreen.createDocument({
    //       url: 'offscreen.html',
    //       //@ts-ignore
    //       reasons: ['USER_MEDIA'],
    //       justification: 'Recording from chrome.tabCapture API',
    //     });
    //   }

    //   // Get the ID of the active tab dynamically
    //   chrome.tabs.query(
    //     { active: true, currentWindow: true },
    //     async function (tabs) {
    //       if (tabs.length > 0) {
    //         const windowId = tabs[0]?.windowId;
    //         const activeTabId = tabs[0]?.id;

    //         //@ts-ignore
    //         const streamId = await chrome.tabCapture.getMediaStreamId({
    //           targetTabId: activeTabId,
    //         });
    //         chrome.runtime.sendMessage({
    //           type: 'start-recording',
    //           target: 'offscreen',
    //           data: streamId,
    //           enableAudio: request.data.enableAudio,
    //         });
    //       } else {
    //         console.log('No active tabs found.');
    //       }
    //     }
    //   );
    // }, 3000);
  } else if (request.data.type === 'stopScreenRecording') {
    chrome.runtime.sendMessage({
      type: 'stop-recording',
      target: 'offscreen',
    });
  } else if (request.data.type === 'startFullScreenRecording') {
    //@ts-ignore
    const existingContexts = await chrome.runtime.getContexts({});
    const offscreenDocument = existingContexts.find(
      (c) => c.contextType === 'OFFSCREEN_DOCUMENT'
    );
    if (!offscreenDocument) {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        //@ts-ignore
        reasons: ['USER_MEDIA'],
        justification: 'Recording from chrome.tabCapture API',
      });
    }

    chrome.runtime.sendMessage({
      type: 'start-desktop-recording',
      target: 'offscreen',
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
  return await sendSettings(request, sender);
};

const getSettingData = async (request, sender) => {
  return await getSettings(request, sender);
};

const checkChecks = async (request, sender) => {
  return await checkChecksData(request, sender);
};

const saveVideo = async (request, sender) => {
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
      chrome.tabs.sendMessage(tabs[0].id, {
        action: request.action,
        data: request?.data,
        ...videoTimes,
      });
    }
  );
};

const recordingStarted = async (request) => {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    store.dispatch(setRecordingStartTime(new Date().getTime()));
    startDevtoolsCapture(tabs[0].id, request.enableAudio);
  });
};

const toggleRecording = async (request, sender) => {
  if (
    store.getState().isScreenCaptureOn &&
    sender.tab.id === store.getState().recordingTabId
  ) {
    chrome.runtime.sendMessage(
      {
        type: 'toggle-recording',
        target: 'offscreen',
      },
      (res) => {
        if (res.status === 'paused') {
          store.dispatch(setPauseRecording());
        } else {
          store.dispatch(setResumeRecording());
        }
      }
    );
  }
};

const toggleAudioMic = async () => {
  const micPerm = await checkMicrophonePermission();
  if (!micPerm) {
    chrome.tabs.create({
      url: chrome.runtime.getURL('permissions.html'),
    });
  }
  chrome.runtime.sendMessage({
    type: 'toggle-audio-mic',
    target: 'offscreen',
  });
};

async function checkMicrophonePermission() {
  try {
    // Query the permission status for the microphone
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

const irregularEvents = async () => {
  return 'Irregular Event received';
};

export default {
  getAllDataFromModal,
  scriptInjection,
  consolingLogs,
  userActions,
  receivingResponseBody,
  showModalByType,
  sendSettingData,
  getSettingData,
  checkChecks,
  saveVideo,
  recordingStarted,
  irregularEvents,
  toggleRecording,
  toggleAudioMic,
  screenshotAction,
};
