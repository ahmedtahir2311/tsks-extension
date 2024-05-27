import { clearDevtools, setDevTools, setTabsData } from "../store/actions";

import store from "../store/store";
import { shouldStopRecordingDevTools } from "./scripts";
import { receivingRequest } from "./services/devtools";

export const processRequestDetails = (tabRequests, requestDetails) => {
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

export const updateRequestHeaders = (tabRequests, requestDetails) => {
  const indexToUpdate = tabRequests?.findIndex(
    (x) => x.requestId === requestDetails.requestId
  );
  if (indexToUpdate !== -1) {
    tabRequests[indexToUpdate].requestHeaders = requestDetails.requestHeaders;
  }
};

export const processResponseDetails = async (tabRequests, responseDetails) => {
  const indexToUpdate = tabRequests?.findIndex(
    (x) => x.requestId === responseDetails.requestId
  );
  if (indexToUpdate !== -1) {
    const timestamp = new Date().getTime();
    tabRequests[indexToUpdate] = {
      ...tabRequests[indexToUpdate],
      ...responseDetails,
      createdAt: timestamp,
      endTime: new Date().getTime(),
    };

    receivingRequest({
      data: tabRequests,
      tabId: responseDetails.tabId,
      tabURL: responseDetails.initiator,
    });
  }
};

export const getAndStoreBasicData = async (change?: boolean) => {
  let queryOptions = { active: true, lastFocusedWindow: true };
  chrome.tabs.query(queryOptions, async ([tab]) => {
    if (
      tab &&
      !tab?.url?.startsWith("chrome://") &&
      !tab?.url?.startsWith("https://chrome.google.com/webstore")
    ) {
      const currentActiveTabId = store.getState().currentActiveTabId;
      const lastActiveTabId = store.getState().lastActiveTabId;
      store.dispatch(
        setTabsData({
          lastActiveTabId: !change ? currentActiveTabId : lastActiveTabId,
          currentActiveTabId: tab?.id,
          ...(tab?.windowId ? { lastActiveWindowId: tab?.windowId } : {}),
        })
      );
    }
  });
};

export async function injectContentScript(tabId: number) {
  try {
    // Attempt to execute a small script to check if your content script is loaded

    await chrome.scripting
      .executeScript({
        target: { tabId: tabId },
        func: () => {
          return window.hasOwnProperty("crosscheckExtensionCSLoaded");
        },
      })
      .then((results) => {
        // Check if the script is already loaded based on the results
        if (results[0].result) {
          console.warn("Content script already injected.");
        } else {
          console.log("Injecting content script.");
          // If not loaded, inject the content script
          chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ["assets/content-script.tsx-loader.js"],
          });
        }
      })
      .catch((error) => {
        console.error("Error injecting content script: ", error);
      });
  } catch (error) {
    console.error("Error injecting content script: ", error);
  }
}

export const removeRecordingFromTabs = async () => {
  chrome.tabs.query({}, async (tabs) => {
    tabs.forEach(async (tab) => {
      shouldStopRecordingDevTools(tab.id);
      await chrome.tabs.sendMessage(tab.id, {
        action: "reset",
        data: {},
      });
    });
  });
};

export const shouldClearDevtools = async () => {
  const devTools = store.getState().devTools;
  const settings = (await localStorage.get("settings")) || {};

  //removing the Devtools Completely
  if (!settings.instantReplay) {
    store.dispatch(clearDevtools());
  }

  const toBeEmptyRecords = [];

  const allowedUrls = settings.alwaysEnableUrls || [];

  for (const [tabId, tabData] of Object.entries(devTools)) {
    const tab = await chrome.tabs.get(+tabId);
    const currentDomain = tab.url;

    if (
      settings.instantReplay &&
      !allowedUrls.some((url) => url.includes(currentDomain))
    ) {
      toBeEmptyRecords.push(tabId);
    }
  }

  const newDevtools = Object.keys(devTools).reduce((acc, key) => {
    if (!toBeEmptyRecords.includes(key)) {
      acc[key] = devTools[key];
    }
    return acc;
  }, {});
  store.dispatch(setDevTools({ ...newDevtools }));

  return false;
};
