import {
  platformInfoHandler,
  getInternetSpeedCategory,
  getBrowserInfo,
  getCurrentTabURL,
  showModalByType as showModal,
  sendSettingData as sendSettings,
  getSettingData as getSettings,
  checkForInjection as checkForInjectionData,
  checkChecks as checkChecksData,
} from './helper-functions';
import { captureNetworkRequests } from './listeners';
import { startDevtoolsCapture, stopDevtoolsCapture } from './scripts';

let tabCapturing = false;
let actions = [];
let consoles = [];
let tab_records = [];
let network = [];

export const receivingRequest = async (request) => {
  network.push(...request.data);
};

export const getMetaInfo = async (sender) => {
  const existingTabData: any =
    tab_records.find((t) => t.tabId === sender.tab.id) || {};

  delete existingTabData.instantReplayEvents;
  delete existingTabData.network;
  delete existingTabData.actions;
  delete existingTabData.consoles;
  return existingTabData;
};

export const getTabCapturing = () => {
  return tabCapturing;
};

const getAllDataFromModal = async () => {
  const deviceInfo = await platformInfoHandler();
  const internetSpeedInfo = getInternetSpeedCategory();
  const browserInfo = getBrowserInfo();
  const url = await getCurrentTabURL();
  return {
    deviceInfo,
    internetSpeedInfo,
    browserInfo,
    url,
  };
};

const scriptInjection = async (request, sender) => {
  tab_records.push({
    tabId: sender.tab.id,
    ...sender,
  });
  captureNetworkRequests(sender.tab.url);

  return sender.tab.id;
};

const consolingLogs = async (request, sender) => {
  const timestamp = new Date().toISOString();
  consoles.push({
    createdAt: timestamp,
    data: request.args,
    type: request.type,
    tabId: sender.tab.id,
  });
  return;
};

const userActions = async (request, sender) => {
  const timestamp = new Date().toISOString();
  actions.push({
    createdAt: timestamp,
    ...request.details,
    tabId: sender.tab.id,
  });
  return;
};

const receivingResponseBody = async (request, sender) => {
  const recordToUpdate = network?.findIndex(
    (x) =>
      x.method === request.method &&
      x.url === request.url &&
      x.tabId === sender.tab.id
  );

  if (recordToUpdate) {
    network[recordToUpdate].response = request.responseText;
    return 'Updated';
  }

  return 'Record not found';
};

const showModalByType = async (request, sender) => {
  if (request.data.type === 'startScreenRecording') {
    tabCapturing = true;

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
          const url = await chrome.tabs.captureVisibleTab(windowId, {
            format: 'png',
          });
          chrome.runtime.sendMessage(
            {
              type: 'start-recording',
              target: 'offscreen',
              data: streamId,
              preview: url,
            },
            function (response) {
              console.log('start response', response);
            }
          );
        } else {
          console.log('No active tabs found.');
        }
      }
    );
  } else if (request.data.type === 'stopScreenRecording') {
    chrome.runtime.sendMessage(
      {
        type: 'stop-recording',
        target: 'offscreen',
      },
      function (response) {
        console.log('stop response', response);
      }
    );
  }
  return await showModal(request, sender);
};

const getConsolesByType = async (request, sender) => {
  const existingTabData: any = sender.tab.id
    ? consoles.filter((x) => x.tabId === sender.tab.id)
    : [];

  const response = request.data.type
    ? existingTabData.filter((e) => e.type === request.data.type)
    : JSON.stringify(existingTabData);
  return response;
};

const getUserActions = async (request, sender) => {
  const existingTabData: any = sender.tab.id
    ? actions.filter((x) => x.tabId === sender.tab.id)
    : [];
  const response = request.data.type
    ? existingTabData.filter((x) => x.event === request.data.type)
    : existingTabData;

  return response;
};

const getNetworkRequestByType = async (request, sender) => {
  const existingTabData = network.filter((t) => t.tabId === sender.tab.id);
  const response = request.data.type
    ? existingTabData.filter((x) => x.type === request.data.type)
    : existingTabData;

  return response;
};

const sendSettingData = async (request, sender) => {
  return await sendSettings(request, sender);
};

const getSettingData = async (request, sender) => {
  return await getSettings(request, sender);
};

const checkForInjection = async (request, sender) => {
  return await checkForInjectionData(sender);
};

const checkChecks = async (request, sender) => {
  return await checkChecksData(request, sender);
};

const saveVideo = async (request, sender) => {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    stopDevtoolsCapture(tabs[0].id);
    chrome.tabs.sendMessage(
      tabs[0].id,
      {
        action: request.action,
        data: request?.data,
        preview: request?.preview,
      },
      function (response) {
        console.log('Response :', response);
      }
    );
  });
};

const recordingStarted = async (request, sender) => {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    startDevtoolsCapture(tabs[0].id);
    chrome.tabs.sendMessage(
      tabs[0].id,
      { action: request.action, data: true },
      function (response) {
        console.log('Response :', response);
      }
    );
  });
};

const irregularEvents = async () => {
  return 'Irregular Event received';
};

export default {
  captureNetworkRequests,
  getAllDataFromModal,
  scriptInjection,
  consolingLogs,
  userActions,
  receivingResponseBody,
  showModalByType,
  getConsolesByType,
  getUserActions,
  getNetworkRequestByType,
  sendSettingData,
  getSettingData,
  checkForInjection,
  checkChecks,
  saveVideo,
  recordingStarted,
  irregularEvents,
};
