// import { getUserLocation } from './helper';

import {
  getBrowserInfo,
  getCurrentTabURL,
  getInternetSpeedCategory,
  getScreenDimensions,
  platformInfoHandler,
  showModalByType,
  startInstantReplay,
} from './helper-functions';
import {
  consolingErrors,
  consolingLogs,
  consolingWarns,
  getConsolesByType,
  getNetworkRequestByType,
  getUserActions,
  irregularEvents,
  receivingRequest,
  receivingResponseBody,
  scriptInjection,
  sendInstantRecordEvent,
  userActions,
} from './dbServices';

let db = null;

chrome.runtime.onInstalled.addListener(() => {
  console.log('CrossCheck-Installed ');

  const dbName = 'crosscheck-testDB';
  const dbVersion = 1;

  const dbOpenRequest = indexedDB.open(dbName, dbVersion);
  dbOpenRequest.onupgradeneeded = (e) => {
    //Making a Table
    db = dbOpenRequest.result;
    db.createObjectStore('tabs_records', {
      keyPath: 'tabId',
      // autoIncrement: true,
    });
  };
  dbOpenRequest.onsuccess = () => {
    db = dbOpenRequest.result;

    //Opening a Tranction
    const transaction = db.transaction(['tabs_records'], 'readwrite');
    const tabs_records = transaction.objectStore('tabs_records');
    db.tabs_records = tabs_records;

    //making a Generic Add Function
    db.add = (
      payload,
      tableName = 'tabs_records',
      permission = 'readwrite'
    ) => {
      const transaction = db.transaction([tableName], permission);
      const tx = transaction.objectStore(tableName);

      // Adding Results
      return new Promise((resolve, reject) => {
        const addRequest = tx.add({ ...payload });

        // On Success
        addRequest.onsuccess = (event) => {
          resolve(event.target.result);
        };

        // On Error
        addRequest.onerror = (event) => {
          reject(event.target.error);
        };
      });
    };

    //making a Generic Put Function
    db.put = async (
      payload,
      tableName = 'tabs_records',
      permission = 'readwrite'
    ) => {
      const transaction = db.transaction([tableName], permission);
      const tx = transaction.objectStore(tableName);

      return new Promise((resolve, reject) => {
        // Adding Results
        const putRequest = tx.put({ ...payload });

        // On Success
        putRequest.onsuccess = (event) => {
          resolve(event.target.result);
        };

        // On Error
        putRequest.onerror = (event) => {
          reject(event.target.error);
        };
      });
    };

    //making a Generic for getById #tabId passed
    db.getById = (
      tabId,
      tableName = 'tabs_records',
      permission = 'readwrite'
    ) => {
      try {
        //Opening a Tranction
        const transaction = db.transaction([tableName], permission);
        const tx = transaction.objectStore(tableName);
        //onSuccess
        return new Promise((resolve, reject) => {
          const getByIdRequest = tx.get(tabId);

          // onSuccess
          getByIdRequest.onsuccess = (event) => {
            const result = event.target.result || {};
            resolve(result);
          };

          // onError
          getByIdRequest.onerror = (event) => {
            reject(event.target.error);
          };
        });
      } catch (error) {
        console.error(error);
      }
    };

    //making a Generic for GetAll Function  #tabId not passed
    db.getAll = (tableName = 'tabs_records', permission = 'readwrite') => {
      try {
        const transaction = db.transaction([tableName], permission);
        const tx = transaction.objectStore(tableName);

        return new Promise((resolve, reject) => {
          const getAllRequest = tx.getAll();
          //onSuccess
          getAllRequest.onsuccess = (event) => {
            const result = event.target.result || {};
            resolve(result);
          };
          //onFailed
          getAllRequest.onerror = (event) => {
            console.error('Record Fetching Failed : ', event.target.error);
            reject(event.target.error);
          };
        });
      } catch (error) {
        console.error(error);
      }
    };
  };

  dbOpenRequest.onerror = (e) => {
    db = null;
    console.error('Error Creating Index Db ', dbOpenRequest);
  };
});

const captureNetworkData = () => {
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
    { urls: ['<all_urls>'] },
    ['requestBody']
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
    { urls: ['<all_urls>'] },
    ['requestHeaders']
  );
  chrome.webRequest.onCompleted.addListener(
    async (responseDetails) => {
      console.log('responseDetails', responseDetails);
      const { tabId } = responseDetails;

      if (tabId !== -1) {
        const indexToUpdate =
          tabRequests[tabId].findIndex(
            (x) => x.requestId === responseDetails.requestId
          ) || -1;

        console.log('indexToUpdate', indexToUpdate);

        if (indexToUpdate !== -1) {
          // If the object with the requestId is found, update its response details
          // const rawBytes = responseDetails.responseBody.raw[0].bytes;
          // const responseBody = JSON.parse(new TextDecoder().decode(rawBytes));

          const timestamp = new Date().toISOString();
          tabRequests[tabId][indexToUpdate] = {
            ...tabRequests[tabId][indexToUpdate],
            responseHeaders: responseDetails.responseHeaders,
            createdAt: timestamp,
            // responseBody,
          };

          //storing Network Request in DB
          await receivingRequest({ data: tabRequests[tabId], tabId }, db);
        }
      }
    },
    { urls: ['<all_urls>'] },
    ['responseHeaders']
  );
};
// Call the function to start capturing network data

captureNetworkData();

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

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  handleAsyncLogic(request, sender)
    .then((a) => {
      sendResponse(a);
    })
    .catch((error) => {
      console.error(request);
    });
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

    await startInstantReplay();
    return injection;
  },
  consolingLogs: async (request, sender) => {
    return await consolingLogs(request, sender, db);
  },
  consolingErrors: async (request, sender) => {
    return await consolingErrors(request, sender, db);
  },
  consolingWarns: async (request, sender) => {
    return await consolingWarns(request, sender, db);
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

  getUserActions: async (request, sender) => {
    return await getUserActions(request, sender, db);
  },

  getNetworkRequestByType: async (request, sender) => {
    return await getNetworkRequestByType(request, sender, db);
  },
  showModalByType: async (request, sender) => {
    if (request.data.type === 'startScreenRecording') {
      tabCapturing = true;
    } else if (request.data.type === 'stopScreenRecording') {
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
  irregularEvents,
};
