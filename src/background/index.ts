// import { getUserLocation } from './helper';

import {
  checkForInjection,
  getBrowserInfo,
  getCurrentTabURL,
  getInternetSpeedCategory,
  getScreenDimensions,
  getSettingData,
  platformInfoHandler,
  sendSettingData,
  showModalByType,
  startInstantReplay,
} from "./helper-functions";
import {
  consolingLogs,
  getConsolesByType,
  getNetworkRequestByType,
  getUserActions,
  irregularEvents,
  receivingRequest,
  receivingResponseBody,
  scriptInjection,
  sendInstantRecordEvent,
  userActions,
  getMetaInfo,
} from "./dbServices";

import { db, initializeDatabase } from "./database";

chrome.runtime.onInstalled.addListener(() => {
  console.log("CrossCheck-Installed ");
  initializeDatabase();
  //     // Fetch stored URLs from chrome.storage.local
  //     chrome.storage.local.get("extensionData", async (data) => {
  //       const extensionSetting = data?.extensionData || {};
  //       const enabledUrls = extensionSetting?.alwaysEnableUrls || [];

  //       // Check if the current URL matches any stored URL pattern
  //       const isMatchingUrl = enabledUrls.some((urlPattern) =>
  //         new RegExp(urlPattern).test(tab.url)
  //       );

  //       // // If there is a match, inject the content script
  //       if (isMatchingUrl) {
  //         registerContentScripting(tab.id, enabledUrls);
  //         // injectContentScript(tab.id);

  //         if (extensionSetting?.enableNetworkCapture) {
  //           captureNetworkData();
  //         }
  //         if (extensionSetting?.instantReplay) {
  //           await startInstantReplay();
  //         }
  //       }
  //     });
  //   }
  // });

  // chrome.tabs.onRemoved.addListener((tabId) => {
  //   chrome.storage.local.get("extensionData", async (data) => {
  //     const extensionSetting = data?.extensionData || {};
  //     const enabledUrls = extensionSetting?.alwaysEnableUrls || [];
  //     unRegisterContentScripting(tabId, enabledUrls);
  //   });
  // });
});
let dbOperationQueue = [];

const captureNetworkData = (url) => {
  const tabRequests = {};

  chrome.webRequest.onBeforeRequest.addListener(
    (requestDetails) => {
      const { tabId } = requestDetails;

      if (tabId !== -1) {
        if (!tabRequests[tabId]) {
          tabRequests[tabId] = [];
        }

        if (requestDetails.requestBody && requestDetails.requestBody.raw) {
          const rawBytes = requestDetails.requestBody.raw[0].bytes;
          const requestBody = JSON.parse(new TextDecoder().decode(rawBytes));

          const indexToUpdate =
            tabRequests[tabId].findIndex(
              (x) => x.requestId === requestDetails.requestId
            ) || -1;

          if (indexToUpdate !== -1) {
            // If the object with the requestId is found, update it
            tabRequests[tabId][indexToUpdate] = {
              ...requestDetails,
              requestBody,
            };
          } else {
            // If the object with the requestId is not found, add a new one
            tabRequests[tabId].push({ ...requestDetails, requestBody });
          }
        } else {
          tabRequests[tabId].push({ ...requestDetails });
        }
      }
    },
    { urls: ["<all_urls>"] },
    ["requestBody", "extraHeaders"]
  );
  chrome.webRequest.onBeforeSendHeaders.addListener(
    (requestDetails) => {
      const { tabId } = requestDetails;

      if (tabId !== -1) {
        const indexToUpdate =
          tabRequests[tabId].findIndex(
            (x) => x.requestId === requestDetails.requestId
          ) || -1;

        if (indexToUpdate !== -1) {
          // If the object with the requestId is found, update its headers
          tabRequests[tabId][indexToUpdate].requestHeaders =
            requestDetails.requestHeaders;
        }
      }
    },
    { urls: ["<all_urls>"] },
    ["requestHeaders", "extraHeaders"]
  );
  chrome.webRequest.onCompleted.addListener(
    async (responseDetails) => {
      const { tabId } = responseDetails;

      if (tabId !== -1) {
        const indexToUpdate =
          tabRequests[tabId].findIndex(
            (x) => x.requestId === responseDetails.requestId
          ) || -1;

        if (indexToUpdate !== -1) {
          const timestamp = new Date().toISOString();
          tabRequests[tabId][indexToUpdate] = {
            ...tabRequests[tabId][indexToUpdate],
            ...responseDetails,
            createdAt: timestamp,
          };

          //storing Network Request in DB

          const operation = () => {
            try {
              const isMatchingUrl = new RegExp(responseDetails.initiator).test(
                url
              );

              if (isMatchingUrl) {
                return receivingRequest(
                  { data: tabRequests[tabId], tabId },
                  db
                );
              } else {
                return null;
              }
            } catch (error) {
              console.error(error);
            }
          };
          enqueueDbOperation(operation);
        }
      }
    },
    { urls: ["<all_urls>"] },
    ["responseHeaders"]
  );
};
// Call the function to start capturing network data

let tabCapturing = false;
let tabsCaptured = [];

// Call the function to start capturing network data
chrome.tabs.onActivated.addListener((tab) => {
  chrome.tabs.get(tab.tabId, (openedTab) => {
    if (tabCapturing) {
      tabsCaptured.push(openedTab);
    }
  });
});

const enqueueDbOperation = (operation) => {
  dbOperationQueue.push(operation);
  if (dbOperationQueue.length) {
    // If this is the only operation in the queue, execute it immediately
    executeNextOperation();
  }
};

const executeNextOperation = () => {
  if (dbOperationQueue.length === 0) {
    return; // Queue is empty
  }

  const currentOperation = dbOperationQueue[0];

  // Execute the operation and wait for it to complete
  currentOperation()
    .then(() => {
      // Remove the completed operation from the queue
      dbOperationQueue.shift();
      // Execute the next operation in the queue
      executeNextOperation();
    })
    .catch((error) => {
      console.error("Error executing DB operation:", error);

      // Remove the failed operation and continue with the next
      dbOperationQueue.shift();
      executeNextOperation();
    });
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const operation = async () => {
    try {
      // Your existing logic for handling async logic
      const result = await handleAsyncLogic(request, sender);
      sendResponse(result);
    } catch (error) {
      console.error(request, error);
    }
  };

  // Enqueue the operation
  enqueueDbOperation(operation);
  return true; // indicate that you wish to send a response asynchronously
});

const handleAsyncLogic = async (request, sender) => {
  return new Promise(async (resolve) => {
    if (allServices[request.action]) {
      const res = await allServices[request.action](request, sender);
      const response = { data: res };
      resolve(response);
    } else {
      const res = await allServices.irregularEvents(request, sender);
      resolve({ error: `Action '${request.action}' ${res}` });
    }
  });
};

const allServices = {
  getAllDataFromModal: async () => {
    const deviceInfo = await platformInfoHandler();
    const internetSpeedInfo = getInternetSpeedCategory();
    const browserInfo = getBrowserInfo();
    const url = await getCurrentTabURL();
    // const locationDetails = await getGeolocationDetails(request);
    return {
      deviceInfo,
      internetSpeedInfo,
      browserInfo,
      url,
      // locationDetails,
    };
  },
  scriptInjection: async (request, sender) => {
    const injection = await scriptInjection(request, sender, db);
    captureNetworkData(sender.tab.url);
    await startInstantReplay();
    return injection;
  },
  consolingLogs: async (request, sender) => {
    console.log(request.type);
    return await consolingLogs(request, sender, db);
  },

  userActions: async (request, sender) => {
    return await userActions(request, sender, db);
  },
  receivingResponseBody: async (request, sender) => {
    return await receivingResponseBody(request, sender, db);
  },
  sendInstantRecordEvent: async (request, sender) => {
    return await sendInstantRecordEvent(request, sender, db);
  },

  //gettingRequests
  getConsolesByType: async (request, sender) => {
    return await getConsolesByType(request, sender, db);
  },

  getMetaInfo: async (request, sender) => {
    return await getMetaInfo(request, sender, db);
  },

  getUserActions: async (request, sender) => {
    return await getUserActions(request, sender, db);
  },

  getNetworkRequestByType: async (request, sender) => {
    return await getNetworkRequestByType(request, sender, db);
  },
  showModalByType: async (request, sender) => {
    if (request.data.type === "startScreenRecording") {
      tabCapturing = true;
    } else if (request.data.type === "stopScreenRecording") {
      tabCapturing = false;
      const uniqueTabsMap = {};
      const uniqueTabsObjects = [];
      tabsCaptured.forEach((tab) => {
        // Use the 'id' as a key in the map to track unique tabs
        if (!uniqueTabsMap.hasOwnProperty(tab.id)) {
          uniqueTabsMap[tab.id] = true;
          uniqueTabsObjects.push(tab);
        }
      });

      request.data.otherData = uniqueTabsObjects;
      tabsCaptured = [];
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

  irregularEvents,
};
