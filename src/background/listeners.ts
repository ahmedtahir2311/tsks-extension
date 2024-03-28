import {
  processRequestDetails,
  processResponseDetails,
  updateRequestHeaders,
} from './helper-functions';
import allServices, {
  getTabCapturing,
  onTabCreated,
  onTabRemoved,
  onTabUpdated,
} from './services';

let tabsCaptured = [];

export default () => {
  // Event listener for tab activation
  chrome.tabs.onActivated.addListener((tab) => {
    chrome.tabs.get(tab.tabId, (openedTab) => {
      if (getTabCapturing) {
        tabsCaptured.push(openedTab);
      }
    });
  });

  chrome.runtime.onInstalled.addListener(() => {
    // initializeDatabase();
  });

  chrome.tabs.onCreated.addListener((tab) => {
    onTabCreated(tab);
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    onTabRemoved(tabId);
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    onTabUpdated(tabId, changeInfo, tab);
  });

  chrome.runtime.onMessageExternal.addListener(
    async (request, sender, sendResponse) => {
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
};

export const captureNetworkRequests = (url) => {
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
