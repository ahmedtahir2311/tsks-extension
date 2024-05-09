import { CROSSCHECK_WEBSITE } from '../constants/secrets';
import { addUserAction, setDeviceInfo, setTabsData } from '../store/actions';
import store from '../store/store';
import {
  getAndStoreBasicData,
  getGeolocationDetailsByApi,
  getPersonalInformation,
  injectContentScript,
  processRequestDetails,
  processResponseDetails,
  updateRequestHeaders,
} from './helper-functions';
import { startDevtoolsCapture, stopDevtoolsCapture } from './scripts';
import allServices, { getAllDataFromModal } from './services';

let tabsCaptured = [];

export default () => {
  // Event listener for tab activation
  chrome.tabs.onActivated.addListener(async (tab) => {
    const activeTab = await chrome.tabs.get(tab.tabId);
    if (activeTab.url && !activeTab.url.startsWith('chrome://')) {
      injectContentScript(tab.tabId);
      await getAndStoreBasicData();
    }

    if (store.getState().isScreenCaptureOn) {
      tabsCaptured.push(activeTab);

      if (
        store.getState().recordingMode === 'desktopRecording' &&
        !(activeTab.url.includes('chrome://') || activeTab.url === '')
      ) {
        startDevtoolsCapture(activeTab.id, null);
      }
    }
  });

  chrome.runtime.onInstalled.addListener(async () => {
    chrome.tabs.query({}, (tabs) => {
      tabs
        .filter(({ url }) => !url.startsWith('chrome://'))
        .forEach((tab) => {
          chrome.scripting.executeScript({
            target: { tabId: tab.id },

            func: () => {
              // @ts-ignore
              delete window.crosscheckExtensionCSLoaded;
            },
          });
        });
    });
    const res = await getAllDataFromModal();
    const location = await getGeolocationDetailsByApi();
    await getPersonalInformation();
    store.dispatch(setDeviceInfo({ ...res, location }));
    console.log('Extension installed');
  });

  chrome.runtime.onMessageExternal.addListener(
    async (request, sender, sendResponse) => {
      if (![CROSSCHECK_WEBSITE].includes(sender.origin)) {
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

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    const operation = async () => {
      try {
        let result;
        if (allServices[request.action]) {
          result = await allServices[request.action](request, sender);
        } else {
          result = await allServices.irregularEvents();
        }
        sendResponse({ data: result });
      } catch (error) {
        console.error('Error handling message:', error);
        sendResponse({ error: 'Internal server error' });
      }
    };

    operation();

    return true; // Indicates async response
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete') getAndStoreBasicData(true);
    if (store.getState().isScreenCaptureOn) {
      startDevtoolsCapture(tabId, null);
    }
    if (
      changeInfo.status === 'complete' &&
      tab.url &&
      !tab.url.startsWith('chrome://')
    ) {
      injectContentScript(tabId);
    }
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    const recordingTabId = store.getState().recordingTabId;
    const mode = store.getState().recordingMode;
    if (recordingTabId === tabId && mode === 'tabRecording') {
      stopDevtoolsCapture(tabId);
      chrome.runtime.sendMessage({
        type: 'discard-recording',
        target: 'offscreen',
      });
    }
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    const recordingTabId = store.getState().recordingTabId;
    const mode = store.getState().recordingMode;
    if (recordingTabId === tabId && mode === 'tabRecording') {
      stopDevtoolsCapture(tabId);
      chrome.runtime.sendMessage({
        type: 'discard-recording',
        target: 'offscreen',
      });
    }
  });
};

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
      store.getState().isScreenCaptureOn &&
      store.getState().recordingTabId === requestDetails.tabId
    ) {
      const { tabId } = requestDetails;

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
      store.getState().isScreenCaptureOn &&
      store.getState().recordingTabId === requestDetails.tabId
    ) {
      const { tabId } = requestDetails;

      if (tabId !== -1) {
        updateRequestHeaders(tabRequests[tabId], requestDetails);
      }
    }
  };

  listeners.onCompletedListener = async (responseDetails) => {
    if (
      store.getState().isScreenCaptureOn &&
      store.getState().recordingTabId === responseDetails.tabId
    ) {
      const { tabId } = responseDetails;

      if (tabId !== -1) {
        await processResponseDetails(tabRequests[tabId], responseDetails);
      }
    }
  };

  chrome.webRequest.onBeforeRequest.addListener(
    listeners.onBeforeRequestListener,
    { urls: ['<all_urls>'] },
    ['requestBody', 'extraHeaders']
  );

  chrome.webRequest.onBeforeSendHeaders.addListener(
    listeners.onBeforeSendHeadersListener,
    { urls: ['<all_urls>'] },
    ['requestHeaders', 'extraHeaders']
  );

  chrome.webRequest.onCompleted.addListener(
    listeners.onCompletedListener,
    { urls: ['<all_urls>'] },
    ['responseHeaders']
  );

  return listeners;
};

export const removeNetworkRequestListeners = (listeners) => {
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
