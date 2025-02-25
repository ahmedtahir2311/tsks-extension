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
import { reduxStore } from "../utils/redux-store.util";

let networkListeners: any = {};

export async function startDevtoolsCapture(tabId, isInitialRecording = false) {
  return;
  try {
    if (tabId && tabId !== -1) {
      const settings: any = await localStorage.get("settings");


      if (!settings) return;

      const recordDevTools = settings?.devtoolsRecording;

      if (recordDevTools) store.dispatch(storeRecordingTab({ tabId }));
      // @ts-ignore
      if (tabId && tabId !== -1) {
        //TODO: this checks only work if not Present if it is present already then what?
        networkListeners = recordDevTools ? captureNetworkRequests() : {};
      }

      chrome.tabs.sendMessage(tabId, {
        action: "startDevtoolsCapture",
        recordDevTools,
      });
    }
  } catch (error) {
    console.error("Not able to capture Devtools ", error);
  }
}

// export async function startDevtoolsCapture(tabId, isInitialRecording = false) {
//   try {
//     console.log("----store?.getState()", store?.getState())
//     if (tabId && tabId !== -1) {
//       const settings: any = await localStorage.get("settings");
//       if (!settings) return;

//       const recordDevTools = settings?.devtoolsRecording;

//       // Dev Tools Recording is off so return from here.
//       if(!recordDevTools) return;
      
//         store.dispatch(storeRecordingTab({ tabId }));
//         //TODO: this checks only work if not Present if it is present already then what?
//         networkListeners = captureNetworkRequests();

//       chrome.tabs.sendMessage(tabId, {
//         action: "startDevtoolsCapture",
//         recordDevTools,
//       });
//     }
//   } catch (error) {
//     console.error("Not able to capture Devtools ", error);
//   }
// }

export async function stopDevtoolsCapture(tabId, confirmed = false) {
  return false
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


export const captureNetworkRequests = () => {
  const tabRequests = {};
  // References to the listeners
  const listeners = {
    onBeforeRequestListener: null,
    onBeforeSendHeadersListener: null,
    onCompletedListener: null,
  };

  listeners.onBeforeRequestListener = async (requestDetails) => {
    try {
      const TabIds = store.getState().recording.recordingTabIds;
      const recordingMood = store.getState().recording.mode;
      if (
        requestDetails.tabId &&
        (recordingMood === "fullScreen"
          ? TabIds.includes(requestDetails.tabId)
          : true)
      ) {
        const shouldRecord = await shouldRecordDevTools(requestDetails.tabId);

        if (shouldRecord) {
          const { tabId } = requestDetails;
          requestDetails.startTime = new Date().getTime();

          if (tabId !== -1) {
            if (!tabRequests[tabId]) {
              tabRequests[tabId] = [];
            }

            processRequestDetails(tabRequests[tabId], requestDetails);
          }
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  listeners.onBeforeSendHeadersListener = async (requestDetails) => {
    try {
      const TabIds = store.getState().recording.recordingTabIds;
      const recordingMood = store.getState().recording.mode;
      if (
        requestDetails.tabId &&
        (recordingMood === "fullScreen"
          ? TabIds.includes(requestDetails.tabId)
          : true)
      ) {
        const shouldRecord = await shouldRecordDevTools(requestDetails.tabId);

        if (shouldRecord) {
          const { tabId } = requestDetails;

          if (tabId !== -1) {
            updateRequestHeaders(tabRequests[tabId], requestDetails);
          }
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  listeners.onCompletedListener = async (responseDetails) => {
    try {
      const TabIds = store.getState().recording.recordingTabIds;
      const recordingMood = store.getState().recording.mode;
      if (
        responseDetails.tabId &&
        (recordingMood === "fullScreen"
          ? TabIds.includes(responseDetails.tabId)
          : true)
      ) {
        const shouldRecord = await shouldRecordDevTools(responseDetails.tabId);

        if (
          shouldRecord // it should check for initiator ID in case of
        ) {
          const { tabId } = responseDetails;

          if (tabId !== -1) {
            await processResponseDetails(tabRequests[tabId], responseDetails);
          }
        }
      }
    } catch (error) {
      console.error(error);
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

// import store from "../store/store";
// import localStorage from "../utils/localstorage";
// import { storeRecordingTab, clearDevtools } from "../store/actions";
// import { getCurrentTabDetails, processRequestDetails, processResponseDetails, shouldRecordDevTools, updateRequestHeaders } from "./helper-functions";

// let activeTabId = null;
// let isRecording = false;

// export async function startDevtoolsCapture(tabId) {
//   try {
//     if (!tabId || tabId === -1) return;

//     const settings = await localStorage.get("settings");
//     const { devtoolsRecording } = settings || {};

//     if (!devtoolsRecording) return;

//     activeTabId = tabId;
//     isRecording = true;
//     store.dispatch(storeRecordingTab({ tabId }));

//     chrome.webRequest.onBeforeRequest.addListener(
//       handleBeforeRequest,
//       { urls: ["<all_urls>"] },
//       ["requestBody", "extraHeaders"]
//     );

//     chrome.webRequest.onBeforeSendHeaders.addListener(
//       handleBeforeSendHeaders,
//       { urls: ["<all_urls>"] },
//       ["requestHeaders", "extraHeaders"]
//     );

//     chrome.webRequest.onCompleted.addListener(
//       handleCompleted,
//       { urls: ["<all_urls>"] },
//       ["responseHeaders"]
//     );

//     chrome.tabs.sendMessage(tabId, {
//       action: "startDevtoolsCapture",
//       recordDevTools: true,
//     });
//   } catch (error) {
//     console.error("Failed to start Devtools capture", error);
//   }
// }

// export function stopDevtoolsCapture() {
//   try {
//     if (!isRecording) return;

//     chrome.webRequest.onBeforeRequest.removeListener(handleBeforeRequest);
//     chrome.webRequest.onBeforeSendHeaders.removeListener(handleBeforeSendHeaders);
//     chrome.webRequest.onCompleted.removeListener(handleCompleted);

//     if (activeTabId) {
//       chrome.tabs.sendMessage(activeTabId, {
//         action: "stopDevtoolsCapture",
//         recordDevTools: false,
//       });
//     }

//     activeTabId = null;
//     isRecording = false;
//     store.dispatch(clearDevtools());
//   } catch (error) {
//     console.error("Failed to stop Devtools capture", error);
//   }
// }

// function handleBeforeRequest(requestDetails) {
//   if (!isRecording || requestDetails.tabId !== activeTabId) return;
//   processRequestDetails([], requestDetails);
// }

// function handleBeforeSendHeaders(requestDetails) {
//   if (!isRecording || requestDetails.tabId !== activeTabId) return;
//   updateRequestHeaders([], requestDetails);
// }

// function handleCompleted(responseDetails) {
//   if (!isRecording || responseDetails.tabId !== activeTabId) return;
//   processResponseDetails([], responseDetails);
// }

// // Track active tab changes
// chrome.tabs.onActivated.addListener((activeInfo) => {
//   if (isRecording && activeInfo.tabId !== activeTabId) {
//     stopDevtoolsCapture();
//     startDevtoolsCapture(activeInfo.tabId);
//   }
// });
