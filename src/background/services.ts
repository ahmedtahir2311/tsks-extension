import { initializeDatabase, put, getById } from './database';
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
  filterOutOldData,
} from './helper-functions';
import { captureNetworkRequests } from './listeners';

let tabCapturing = false;

initializeDatabase();

export const receivingRequest = async (request) => {
  const existingTabData: any = (await getById('network', request.tabId)) || {};
  const isMatchingURL = checkForInjectionData({
    tab: { url: existingTabData.url },
  });
  const newData = isMatchingURL ? filterOutOldData(request.data) : null;

  if (isMatchingURL) {
    await put('network', {
      ...existingTabData,
      tabId: request.tabId,
      network: newData,
    });
    return 'Updated';
  } else {
    return 'Not Updated';
  }
};

export const getMetaInfo = async (sender) => {
  const existingTabData: any = sender.tab.id
    ? await getById('tab_records', sender.tab.id)
    : {};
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
  const existingTabData: any = sender.tab.id
    ? await getById('tab_records', sender.tab.id)
    : {};
  const injection = await put('tab_records', {
    tabId: sender.tab.id,
    ...existingTabData,
    ...sender,
  });

  captureNetworkRequests(sender.tab.url);

  return injection;
};

const consolingLogs = async (request, sender) => {
  const timestamp = new Date().toISOString();
  const existingTabData: any = (await getById('consoles', sender.tab.id)) || {};

  const updatedConsoles = {
    ...(existingTabData.consoles || {}),
    [request.type]: [
      ...(existingTabData.consoles?.[request.type]
        ? filterOutOldData(existingTabData.consoles[request.type])
        : []),
      { createdAt: timestamp, data: request.args, type: request.type },
    ],
  };

  await put('consoles', {
    ...existingTabData,
    tabId: sender.tab.id,
    consoles: updatedConsoles,
  });
  return;
};

const userActions = async (request, sender) => {
  const timestamp = new Date().toISOString();
  const existingTabData: any = (await getById('actions', sender.tab.id)) || {};

  const updatedActions = [
    ...filterOutOldData(existingTabData.actions || []),
    { createdAt: timestamp, ...request.details },
  ];

  await put('actions', {
    ...existingTabData,
    tabId: sender.tab.id,
    actions: updatedActions,
  });
  return;
};

const receivingResponseBody = async (request, sender) => {
  const existingTabData: any = (await getById('network', sender.tab.id)) || {};
  const recordToUpdate = existingTabData.network?.find(
    (x) => x.method === request.method && x.url === request.url
  );

  if (recordToUpdate) {
    recordToUpdate.response = request.responseText;
    await put('network', existingTabData);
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
    console.log('here');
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
  console.log('---->', request, sender);
  return await showModal(request, sender);
};

const getConsolesByType = async (request, sender) => {
  const existingTabData: any = sender.tab.id
    ? await getById('consoles', sender.tab.id)
    : {};

  const response = request.data.type
    ? existingTabData.consoles[request.data.type]
    : JSON.stringify(existingTabData.consoles);
  return response;
};

const getUserActions = async (request, sender) => {
  const existingTabData: any = sender.tab.id
    ? await getById('actions', sender.tab.id)
    : {};
  const response = request.data.type
    ? existingTabData.actions.filter((x) => x.event === request.data.type)
    : existingTabData.actions;

  return response;
};

const getNetworkRequestByType = async (request, sender) => {
  const existingTabData: any = sender.tab.id
    ? await getById('network', sender.tab.id)
    : {};
  const response = request.data.type
    ? existingTabData.network.filter((x) => x.type === request.data.type)
    : existingTabData.network;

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
