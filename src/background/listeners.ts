import { CROSSCHECK_WEBSITE } from '../constants/secrets';
import store from '../store/store';
import {
  getAndStoreBasicData,
  getExtensionData,
  getPersonalInformation,
  injectContentScript,
} from './helper-functions';
import { startDevtoolsCapture, stopDevtoolsCapture } from './scripts';
import allServices from './services';

let tabsCaptured = [];

export default () => {
  // Event listener for tab activation
  chrome.tabs.onActivated.addListener(async (tab) => {
    const activeTab = await chrome.tabs.get(tab.tabId);
    if (
      activeTab.url &&
      !activeTab.url.startsWith('chrome://') &&
      !activeTab?.url?.startsWith('https://chrome.google.com/webstore')
    ) {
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
        .filter(
          ({ url }) =>
            !url.startsWith('chrome://') &&
            !url?.startsWith('https://chrome.google.com/webstore')
        )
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
    await getPersonalInformation();
    await getExtensionData();
    chrome.storage.local.set({ location });

    console.log('Extension installed');
  });

  chrome.runtime.onMessageExternal.addListener(
    async (request, sender, sendResponse) => {
      if (![CROSSCHECK_WEBSITE].includes(sender.origin)) {
        return null;
      } else {
        try {
          if (request && request.token) {
            const accessToken = await chrome.storage.local.get('accessToken');
            if (typeof accessToken.accessToken === 'string') {
              return sendResponse({
                success: true,
                message: 'Already Logged In',
              });
            } else {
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
      !tab.url.startsWith('chrome://') &&
      !tab.url?.startsWith('https://chrome.google.com/webstore')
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

  chrome.runtime.onConnect.addListener(function (port) {
    if (port.name === 'devtools' || port.name === 'instantReplay') {
      port.onMessage.addListener(function (request) {
        if (allServices[request.action]) {
          allServices[request.action](request, port.sender);
        } else {
          allServices.irregularEvents();
        }
      });
      port.onDisconnect.addListener(function () {
        console.log('Disconnected');
      });
    }
  });
};
