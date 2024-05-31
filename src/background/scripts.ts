import { clearDevtools } from "../store/actions";
import store from "../store/store";
import localStorage from "../utils/localstorage";

import {
  processRequestDetails,
  processResponseDetails,
  updateRequestHeaders,
} from "./helper-functions";

let networkListeners = {};

export async function startDevtoolsCapture(tabId, isInitialRecording = false) {
  const settings: any = await localStorage.get("settings");

  const recordDevTools = settings?.devtoolsRecording;

  if (isInitialRecording || !store.getState().recording.isRecording) {
    store.dispatch(clearDevtools()); //TODO:  will override by function that will check for the if recording should be stopped or not

    console.log("here");
    networkListeners = recordDevTools ? captureNetworkRequests() : {};
  }

  console.log("Im in script ", {
    recordDevTools,
    recording: store.getState().recording.isRecording,
  });

  chrome.tabs.sendMessage(tabId, {
    action: "startDevtoolsCapture",
    recordDevTools,
  });
}

export async function stopDevtoolsCapture(tabId) {
  const settings: any = await localStorage.get("settings");
  const recordDevTools = settings.devtoolsRecording;
  recordDevTools && removeNetworkRequestListeners(networkListeners);

  chrome.tabs.sendMessage(tabId, {
    action: "stopDevtoolsCapture",
    recordDevTools,
  });
}

export const captureNetworkRequests = () => {
  const tabRequests = {};
  // References to the listeners
  const listeners = {
    onBeforeRequestListener: null,
    onBeforeSendHeadersListener: null,
    onCompletedListener: null,
  };

  listeners.onBeforeRequestListener = (requestDetails) => {
    if (
      store.getState().recording.isRecording &&
      store.getState().initiatorTabId === requestDetails.tabId
    ) {
      const { tabId } = requestDetails;
      requestDetails.startTime = new Date().getTime();

      if (tabId !== -1) {
        if (!tabRequests[tabId]) {
          tabRequests[tabId] = [];
        }

        processRequestDetails(tabRequests[tabId], requestDetails);
      }
    }
  };

  listeners.onBeforeSendHeadersListener = (requestDetails) => {
    if (
      store.getState().recording.isRecording &&
      store.getState().initiatorTabId === requestDetails.tabId
    ) {
      const { tabId } = requestDetails;

      if (tabId !== -1) {
        updateRequestHeaders(tabRequests[tabId], requestDetails);
      }
    }
  };

  listeners.onCompletedListener = async (responseDetails) => {
    if (
      store.getState().recording.isRecording &&
      store.getState().initiatorTabId === responseDetails.tabId
    ) {
      const { tabId } = responseDetails;

      if (tabId !== -1) {
        await processResponseDetails(tabRequests[tabId], responseDetails);
      }
    }
  };

  chrome.webRequest.onBeforeRequest.addListener(
    listeners.onBeforeRequestListener,
    { urls: ["<all_urls>"] },
    ["requestBody", "extraHeaders"]
  );

  chrome.webRequest.onBeforeSendHeaders.addListener(
    listeners.onBeforeSendHeadersListener,
    { urls: ["<all_urls>"] },
    ["requestHeaders", "extraHeaders"]
  );

  chrome.webRequest.onCompleted.addListener(
    listeners.onCompletedListener,
    { urls: ["<all_urls>"] },
    ["responseHeaders"]
  );
  console.log("Network Network capturing Stopped", { listeners });
  return listeners;
};

export const removeNetworkRequestListeners = (listeners) => {
  console.log("capturing Started", { listeners });

  if (listeners.onBeforeRequestListener) {
    chrome.webRequest.onBeforeRequest.removeListener(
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
