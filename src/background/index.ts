// Import necessary modules and functions
import { db, initializeDatabase } from './database';
import {
  platformInfoHandler,
  getInternetSpeedCategory,
  getBrowserInfo,
  getCurrentTabURL,
  showModalByType,
  startInstantReplay,
  sendSettingData,
  getSettingData,
  checkForInjection,
  checkChecks,
} from './helper-functions';
import {
  consolingLogs,
  getConsolesByType,
  getNetworkRequestByType,
  getUserActions,
  irregularEvents,
  receivingRequest,
  receivingResponseBody,
  scriptInjection,
  // sendInstantRecordEvent,
  userActions,
} from './dbServices';

chrome.runtime.onInstalled.addListener(() => {
  // console.log('CrossCheck-Installed ');
  initializeDatabase();
});

const dbOperationQueues = {};

const enqueueDbOperation = (queueName, operation) => {
  if (!dbOperationQueues[queueName]) {
    dbOperationQueues[queueName] = [];
  }

  dbOperationQueues[queueName].push(operation);

  if (dbOperationQueues[queueName].length === 1) {
    executeNextOperation(queueName);
  }
};

const executeNextOperation = async (queueName) => {
  const queue = dbOperationQueues[queueName];
  if (!queue || queue.length === 0) {
    return; // Queue is empty or doesn't exist
  }

  const currentOperation = queue[0];
  try {
    await currentOperation();
  } catch (error) {
    console.error(`Error executing ${queueName} DB operation:`, error);
  }
  queue.shift();
  executeNextOperation(queueName);
};

chrome.runtime.onMessageExternal.addListener(
  async (request, sender, sendResponse) => {
    // console.log("request:", request, sender, sendResponse);
    if (
      ![
        'https://app.crosscheck.cloud',
        'https://app-dev.crosscheck.cloud',
        'http://localhost:3000',
      ].includes(sender.origin)
    ) {
      return null; // Unauthorized origin
    } else {
      try {
        if (request && request.token) {
          await chrome.storage.local.set({ accessToken: request.token });
          chrome.runtime.sendMessage(
            { message: 'AUTH_TOKEN', token: request.token },
            (response) => {
              if (response?.reply) {
                sendResponse({ success: true, message: response.reply });
              }
            }
          );
        }
      } catch (error) {
        console.error('Error handling external message:', error);
        sendResponse({ success: false, message: 'Error handling message' });
      }
      return true; // Indicates asynchronous response
    }
  }
);

let tabCapturing = false;
let tabsCaptured = [];

console.log('Initial tabCapturing state:', tabCapturing);

const allServices = {
  getAllDataFromModal: async () => {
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
  },

  scriptInjection: async (request, sender) => {
    const injection = await scriptInjection(request, sender);
    captureNetworkData(sender.tab.url);
    const extensionData = await chrome.storage.local.get('extensionData');
    const extensionSetting = extensionData?.extensionData || {};
    extensionSetting?.instantReplay && (await startInstantReplay());
    return injection;
  },

  consolingLogs: async (request, sender) => {
    const timestamp = new Date().toISOString();
    return await consolingLogs(request, sender, timestamp);
  },

  userActions: async (request, sender) => {
    const timestamp = new Date().toISOString();
    return await userActions(request, sender, timestamp);
  },
  receivingResponseBody: async (request, sender) => {
    return await receivingResponseBody(request, sender);
  },
  // sendInstantRecordEvent: async (request, sender) => {
  //   const timestamp = new Date().toISOString();
  //   return await sendInstantRecordEvent(request, sender, timestamp);
  // },

  getConsolesByType: async (request, sender) => {
    return await getConsolesByType(request, sender);
  },

  getUserActions: async (request, sender) => {
    return await getUserActions(request, sender);
  },

  getNetworkRequestByType: async (request, sender) => {
    return await getNetworkRequestByType(request, sender);
  },

  showModalByType: async (request, sender) => {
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
      chrome.tabs.query({ active: true, currentWindow: true }, async function(tabs) {
        if (tabs.length > 0) {
          const windowId = tabs[0]?.windowId
          const activeTabId = tabs[0]?.id;

          //@ts-ignore
          const streamId = await chrome.tabCapture.getMediaStreamId({
            targetTabId: activeTabId,
          });
          const url = await chrome.tabs.captureVisibleTab(windowId, {
            format: "png",
          });
          chrome.runtime.sendMessage(
            {
              type: 'start-recording',
              target: 'offscreen',
              data: streamId,
              preview: url
            },
            function (response) {
              console.log('start response', response);
            }
          );
          // console.log("hittt//////////", url)
        } else {
          console.log("No active tabs found.");
        }
      });
      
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
      return;
    }
    return await showModalByType(request, sender, db);
  },


  sendSettingData: async (request, sender) => {
    return await sendSettingData(request, sender);
  },
  getSettingData: async (request, sender) => {
    return await getSettingData(request, sender);
  },
  checkForInjection: async (request, sender) => {
    return await checkForInjection(sender);
  },
  checkChecks: async (request, sender) => {
    return await checkChecks(request, sender, db);
  },

  irregularEvents,
};

// const dbServices = {
//   consolingLogs,
//   getConsolesByType,
//   getNetworkRequestByType,
//   getUserActions,
//   irregularEvents,
//   receivingResponseBody,
//   sendInstantRecordEvent,
//   userActions,
// };

// Object.assign(allServices, dbServices);

const queueNameMapping = {
  getAllDataFromModal: 'getAllDataFromModal',
  scriptInjection: 'scriptInjection',
  consolingLogs: 'consolingLogs',
  userActions: 'userActions',
  receivingResponseBody: 'receivingResponseBody',
  sendInstantRecordEvent: 'sendInstantRecordEvent',
  getConsolesByType: 'getConsolesByType',
  getUserActions: 'getUserActions',
  getNetworkRequestByType: 'getNetworkRequestByType',
  showModalByType: 'showModalByType',
  sendSettingData: 'sendSettingData',
  getSettingData: 'getSettingData',
  checkForInjection: 'checkForInjection',
  checkChecks: 'checkChecks',
  irregularEvents: 'irregularEvents',
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const operation = async () => {
    try {
      let result;
      if (allServices[request.action]) {
        result = await allServices[request.action](request, sender);
      } else {
        result = await allServices.irregularEvents(request, sender);
      }
      sendResponse({ data: result });
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ error: 'Internal server error' });
    }
  };

  const queueName = queueNameMapping[request.action] || 'default';

  if (!!(queueName && operation)) enqueueDbOperation(queueName, operation);

  return true;
});

const captureNetworkData = (url) => {
  const tabRequests = {};

  chrome.webRequest.onBeforeRequest.addListener(
    (requestDetails) => {
      const { tabId } = requestDetails;

      if (tabId !== -1) {
        if (!tabRequests[tabId]) {
          tabRequests[tabId] = [];
        }

        processRequestDetails(tabRequests[tabId], requestDetails);
      }
    },
    { urls: ['<all_urls>'] },
    ['requestBody', 'extraHeaders']
  );

  chrome.webRequest.onBeforeSendHeaders.addListener(
    (requestDetails) => {
      const { tabId } = requestDetails;

      if (tabId !== -1) {
        updateRequestHeaders(tabRequests[tabId], requestDetails);
      }
    },
    { urls: ['<all_urls>'] },
    ['requestHeaders', 'extraHeaders']
  );

  chrome.webRequest.onCompleted.addListener(
    async (responseDetails) => {
      const { tabId } = responseDetails;

      if (tabId !== -1) {
        await processResponseDetails(tabRequests[tabId], responseDetails, url);
      }
    },
    { urls: ['<all_urls>'] },
    ['responseHeaders']
  );
};

const processRequestDetails = (tabRequests, requestDetails) => {
  if (requestDetails.requestBody && requestDetails.requestBody.raw) {
    const rawBytes = requestDetails.requestBody.raw[0].bytes;
    const requestBody = JSON.parse(new TextDecoder().decode(rawBytes));

    const indexToUpdate = tabRequests?.findIndex(
      (x) => x.requestId === requestDetails.requestId
    );
    if (indexToUpdate !== -1) {
      tabRequests[indexToUpdate] = { ...requestDetails, requestBody };
    } else {
      tabRequests.push({ ...requestDetails, requestBody });
    }
  } else {
    tabRequests.push({ ...requestDetails });
  }
};

const updateRequestHeaders = (tabRequests, requestDetails) => {
  const indexToUpdate = tabRequests?.findIndex(
    (x) => x.requestId === requestDetails.requestId
  );
  if (indexToUpdate !== -1) {
    tabRequests[indexToUpdate].requestHeaders = requestDetails.requestHeaders;
  }
};

const processResponseDetails = async (tabRequests, responseDetails, url) => {
  const indexToUpdate = tabRequests.findIndex(
    (x) => x.requestId === responseDetails.requestId
  );
  if (indexToUpdate !== -1) {
    const timestamp = new Date().toISOString();
    tabRequests[indexToUpdate] = {
      ...tabRequests[indexToUpdate],
      ...responseDetails,
      createdAt: timestamp,
    };

    enqueueDbOperation('receivingResponseBody', () =>
      receivingRequest({ data: tabRequests, tabId: responseDetails.tabId })
    );
  }
};

// Event listener for tab activation
chrome.tabs.onActivated.addListener((tab) => {
  chrome.tabs.get(tab.tabId, (openedTab) => {
    if (tabCapturing) {
      tabsCaptured.push(openedTab);
    }
  });
});

chrome.runtime?.onMessage?.addListener(function (
  request,
  sender,
  sendResponse
) {
  if (request?.action === "save-video") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(tabs[0].id, { action: request.action, data: request?.data, preview: request?.preview}, function (response) {
        console.log("Response :", response);
      });
    });
  }
})