import store from "../store/store";
import localStorage from "../utils/localstorage";
import { clearDevtools, storeRecordingTab } from "../store/actions";

import {
  getCurrentTabDetails,
  processRequestDetails,
  processResponseDetails,
  shouldRecordDevTools,
  updateRequestHeaders,
} from "./helper-functions";
import { shouldInstantReplayRecord } from "./helpers/instant-reply";
import instantReplay from "./services/instant-replay";
import { captureTypes } from "./services/checks/helpers";

let networkListeners: any = {};

export async function startDevtoolsCapture(tabId, isInitialRecording = false) {
  try {
    if (tabId && tabId !== -1) {
      const settings: any = await localStorage.get("settings");
      if (!settings) return;

      const recordDevTools = settings?.devtoolsRecording;

      if (recordDevTools) store.dispatch(storeRecordingTab({ tabId }));
      // @ts-ignore
      //TODO: this checks only work if not Present if it is present already then what?
      networkListeners = recordDevTools ? captureNetworkRequests() : {};

      chrome.tabs.sendMessage(tabId, {
        action: "startDevtoolsCapture",
        recordDevTools,
      });
    }
  } catch (error) {
    console.error("Not able to capture Devtools ", error);
  }
}

export async function stopDevtoolsCapture(tabId, confirmed = false) {
  try {
    if (tabId && tabId !== -1) {
      const currentTab = await getCurrentTabDetails(tabId);
      if (!currentTab) return;

      const isInstantReplay = await shouldInstantReplayRecord(currentTab.url);
      if (confirmed || !isInstantReplay) {
        const settings: any = await localStorage.get("settings");
        const recordDevTools = settings?.devtoolsRecording;
        recordDevTools && removeNetworkRequestListeners(networkListeners);

        chrome.tabs.sendMessage(tabId, {
          action: "stopDevtoolsCapture",
          recordDevTools,
        });
      }
    }
  } catch (error) {
    console.error("Can Not Stop Devtools", error);
  }
}

const shouldProccess = (recordingMood, TabIds, requestDetails) => {
  const { tabId } = requestDetails;
  if (
    recordingMood === captureTypes.FULL_SCREEN ||
    recordingMood === captureTypes.CURRENT_TAB
  ) {
    if (TabIds.includes(tabId)) {
      return true;
    }
  }
  if (recordingMood === captureTypes.INSTANT_REPLAY || true) {
    // In case of instant replay, recordingMode is null so we shouldn't have check here
    const instantReplays = store.getState().instantReplays;
    // console.log('instantReplays: ', instantReplays);
    const instantReplayTabIds = Object.keys(instantReplays);
    // console.log('instantReplayTabIds: ', instantReplayTabIds);
    if (instantReplayTabIds.includes(tabId.toString())) {
      // Check if it inlcude in instant replay list
      return true;
    }
  }
  return false;
};
// export const captureNetworkRequests = () => {
//   const tabRequests = {};
//   // References to the listeners
//   const listeners = {
//     onBeforeRequestListener: null,
//     onBeforeSendHeadersListener: null,
//     onCompletedListener: null,
//   };

//   listeners.onBeforeRequestListener = async (requestDetails) => {
//     console.log("requestDetails: ", requestDetails);
//     const { tabId } = requestDetails;
//     if (!tabId || tabId === -1) {
//       return false;
//     }
//     try {
//       // TODO: Check when we push things in recordingTabIds
//       const TabIds = store.getState().recording.recordingTabIds;
//       console.log("store.getState(): ", store.getState());
//       console.log("TabIds: ", TabIds);
//       const instantReplays = store.getState().instantReplays;
//       console.log('instantReplays: ', instantReplays);

//       const recordingMood = store.getState().recording.mode;
//       console.log("recordingMood: ", recordingMood);

//       if (shouldProccess(recordingMood, TabIds, requestDetails)) {
//         const shouldRecord = await shouldRecordDevTools(requestDetails.tabId);

//         if (shouldRecord) {
//           requestDetails.startTime = new Date().getTime();

//           if (!tabRequests[tabId]) {
//             tabRequests[tabId] = [];
//           }

//           processRequestDetails(tabRequests[tabId], requestDetails);
//         }
//       }
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   listeners.onBeforeSendHeadersListener = async (requestDetails) => {
//     try {
//       const TabIds = store.getState().recording.recordingTabIds;
//       const recordingMood = store.getState().recording.mode;

//       if (shouldProccess(recordingMood, TabIds, requestDetails)) {
//         const shouldRecord = await shouldRecordDevTools(requestDetails.tabId);

//         if (shouldRecord) {
//           const { tabId } = requestDetails;

//           if (tabId !== -1) {
//             updateRequestHeaders(tabRequests[tabId], requestDetails);
//           }
//         }
//       }
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   listeners.onCompletedListener = async (responseDetails) => {
//     try {
//       const TabIds = store.getState().recording.recordingTabIds;
//       const recordingMood = store.getState().recording.mode;
//       if (shouldProccess(recordingMood, TabIds, responseDetails)) {
//         const shouldRecord = await shouldRecordDevTools(responseDetails.tabId);

//         if (
//           shouldRecord // it should check for initiator ID in case of
//         ) {
//           const { tabId } = responseDetails;

//           if (tabId !== -1) {
//             await processResponseDetails(tabRequests[tabId], responseDetails);
//           }
//         }
//       }
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   chrome.webRequest?.onBeforeRequest.addListener(
//     listeners.onBeforeRequestListener,
//     { urls: ["<all_urls>"] },
//     ["requestBody", "extraHeaders"]
//   );

//   chrome.webRequest?.onBeforeSendHeaders.addListener(
//     listeners.onBeforeSendHeadersListener,
//     { urls: ["<all_urls>"] },
//     ["requestHeaders", "extraHeaders"]
//   );

//   chrome.webRequest?.onCompleted.addListener(
//     listeners.onCompletedListener,
//     { urls: ["<all_urls>"] },
//     ["responseHeaders"]
//   );
//   return listeners;
// };

// Define the queue and processing variables

const requestQueue = [];
let processingQueue = false;
const BATCH_SIZE = 20; // Process 20 requests at a time
const PROCESSING_INTERVAL = 500; // Process every 500ms
const tabRequests = {};

const shouldProcess = (recordingMood, TabIds, requestDetails) => {
  const { tabId } = requestDetails;

  // Check for full screen or current tab recording
  if (
    recordingMood === captureTypes.FULL_SCREEN ||
    recordingMood === captureTypes.CURRENT_TAB
  ) {
    if (TabIds.includes(tabId)) {
      return true;
    }
  }

  // Will run for instant replay
  const instantReplays = store.getState().instantReplays;
  const instantReplayTabIds = Object.keys(instantReplays);
  if (instantReplayTabIds.includes(tabId.toString())) {
    return true;
  }

  return false;
};

// Batch processing functions
const batchProcessRequests = (tabId, requests) => {
  if (!tabRequests[tabId]) {
    tabRequests[tabId] = [];
  }

  // Process all requests in batch
  for (const request of requests) {
    console.log("requestsReqqq: ", requests);
    processRequestDetails(tabRequests[tabId], request);
  }
};

const batchUpdateHeaders = (tabId, headersRequests) => {
  if (!tabRequests[tabId]) {
    tabRequests[tabId] = [];
  }

  // Process all header requests in batch
  console.log("headersRequestsUpdate: ", headersRequests);
  for (const request of headersRequests) {
    updateRequestHeaders(tabRequests[tabId], request);
  }
};

const batchProcessResponses = async (tabId, responses) => {
  if (!tabRequests[tabId]) {
    tabRequests[tabId] = [];
  }

  // Process all responses in batch
  console.log("responsesResponse: ", responses);
  for (const response of responses) {
    await processResponseDetails(tabRequests[tabId], response);
  }
};

// Function to process the queue
const processRequestQueue = async () => {
  if (processingQueue || requestQueue.length === 0) return;

  processingQueue = true;

  try {
    // Take a batch of requests
    const batch = requestQueue.splice(
      0,
      Math.min(BATCH_SIZE, requestQueue.length)
    );
    console.log("batch: ", batch);

    // Process the batch (group by tabId for efficiency)
    const tabGrouped = batch.reduce((acc, item) => {
      const { tabId, data, type } = item;
      if (!acc[tabId])
        acc[tabId] = { requests: [], headers: [], responses: [] };
      acc[tabId][type].push(data);
      return acc;
    }, {});

    // Process each tab's data in bulk
    for (const eachTab of Object.entries(tabGrouped)) {
      const [tabId, data] = eachTab as [any, any];
      if (data.requests.length) {
        batchProcessRequests(Number(tabId), data.requests);
      }
      if (data.headers.length) {
        batchUpdateHeaders(Number(tabId), data.headers);
      }
      if (data.responses.length) {
        await batchProcessResponses(Number(tabId), data.responses);
      }
    }
  } finally {
    processingQueue = false;

    // If there are more items, schedule another processing
    if (requestQueue.length > 0) {
      setTimeout(processRequestQueue, 0);
    }
  }
};

// Start the processing interval
setInterval(processRequestQueue, PROCESSING_INTERVAL);

// Cleanup mechanism for request data
const MAX_REQUESTS_PER_TAB = 1000; // Maximum number of requests to keep per tab
const REQUEST_RETENTION_TIME = 15 * 60 * 1000; // 15 minutes (Can change it to time of instant replay)

const cleanupOldRequests = () => {
  const now = new Date().getTime();

  Object.keys(tabRequests).forEach((tabId) => {
    // Filter out requests older than REQUEST_RETENTION_TIME
    const oldestAllowedTime = now - REQUEST_RETENTION_TIME;

    // Keep only recent requests
    tabRequests[tabId] = tabRequests[tabId].filter(
      (req) => req.startTime && req.startTime > oldestAllowedTime
    );

    // If we still have too many requests, trim the oldest ones
    if (tabRequests[tabId].length > MAX_REQUESTS_PER_TAB) {
      tabRequests[tabId] = tabRequests[tabId].slice(-MAX_REQUESTS_PER_TAB);
    }

    // If the tab has no requests left, delete the entry
    if (tabRequests[tabId].length === 0) {
      delete tabRequests[tabId];
    }
  });
};

// Run cleanup periodically
setInterval(cleanupOldRequests, 60 * 1000); // Run every minute

export const captureNetworkRequests = () => {
  const listeners = {
    onBeforeRequestListener: null,
    onBeforeSendHeadersListener: null,
    onCompletedListener: null,
  };

  listeners.onBeforeRequestListener = async (requestDetails) => {
    const { tabId } = requestDetails;
    if (!tabId || tabId === -1) {
      return false;
    }

    try {
      const state = store.getState();
      const TabIds = state.recording.recordingTabIds;
      const recordingMood = state.recording.mode;

      if (shouldProcess(recordingMood, TabIds, requestDetails)) {
        const shouldRecord = await shouldRecordDevTools(requestDetails.tabId);

        if (shouldRecord) {
          requestDetails.startTime = new Date().getTime();

          // Only queue for batch processing
          requestQueue.push({
            tabId,
            type: "requests",
            data: requestDetails,
          });

          // Initialize tab requests array if needed
          if (!tabRequests[tabId]) {
            tabRequests[tabId] = [];
          }
        }
      }
    } catch (error) {
      console.error("Error in onBeforeRequestListener:", error);
    }
  };

  listeners.onBeforeSendHeadersListener = async (requestDetails) => {
    try {
      const state = store.getState();
      const TabIds = state.recording.recordingTabIds;
      const recordingMood = state.recording.mode;

      if (shouldProcess(recordingMood, TabIds, requestDetails)) {
        const shouldRecord = await shouldRecordDevTools(requestDetails.tabId);

        if (shouldRecord) {
          const { tabId } = requestDetails;
          if (tabId !== -1) {
            // Queue with correct type
            requestQueue.push({
              tabId,
              type: "headers",
              data: requestDetails,
            });
          }
        }
      }
    } catch (error) {
      console.error("Error in onBeforeSendHeadersListener:", error);
    }
  };

  listeners.onCompletedListener = async (responseDetails) => {
    try {
      const state = store.getState();
      const TabIds = state.recording.recordingTabIds;
      const recordingMood = state.recording.mode;

      if (shouldProcess(recordingMood, TabIds, responseDetails)) {
        const shouldRecord = await shouldRecordDevTools(responseDetails.tabId);

        if (shouldRecord) {
          const { tabId } = responseDetails;
          if (tabId !== -1) {
            requestQueue.push({
              tabId,
              type: "responses",
              data: responseDetails,
            });
          }
        }
      }
    } catch (error) {
      console.error("Error in onCompletedListener:", error);
    }
  };

  chrome.webRequest?.onBeforeRequest.addListener(
    listeners.onBeforeRequestListener,
    { urls: ["<all_urls>"] },
    ["requestBody", "extraHeaders"]
  );

  chrome.webRequest?.onBeforeSendHeaders.addListener(
    listeners.onBeforeSendHeadersListener,
    { urls: ["<all_urls>"] },
    ["requestHeaders", "extraHeaders"]
  );

  chrome.webRequest?.onCompleted.addListener(
    listeners.onCompletedListener,
    { urls: ["<all_urls>"] },
    ["responseHeaders"]
  );

  return listeners;
};

// Add cleanup on tab close
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabRequests[tabId]) {
    delete tabRequests[tabId];
  }
});

/*TODOS:
Add allInstantreplay urls from settings and current tab urls initiator tab instead of <all_urls>
*/
export const removeNetworkRequestListeners = (listeners) => {
  if (listeners.onBeforeRequestListener) {
    chrome.webRequest?.onBeforeRequest.removeListener(
      listeners.onBeforeRequestListener
    );
  }
  if (listeners.onBeforeSendHeadersListener) {
    chrome.webRequest.onBeforeSendHeaders.removeListener(
      listeners.onBeforeSendHeadersListener
    );
  }
  if (listeners.onCompletedListener) {
    chrome.webRequest.onCompleted.removeListener(listeners.onCompletedListener);
  }
};
