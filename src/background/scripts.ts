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

let networkListeners: any = {};

export async function startDevtoolsCapture(tabId, isInitialRecording = false) {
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
