import store from '../store/store';
import localStorage from '../utils/localstorage';
import { storeRecordingTab } from '../store/actions';

import {
  getCurrentTabDetails,
  processRequestDetails,
  processResponseDetails,
  shouldRecordDevTools,
  updateRequestHeaders,
} from './helper-functions';
import { shouldInstantReplayRecord } from './helpers/instant-reply';
import { captureTypes } from './services/checks/helpers';

let networkListeners: any = {};

export async function startDevtoolsCapture(tabId, isInitialRecording = false) {
  try {
    if (tabId && tabId !== -1) {
      const settings: any = await localStorage.get('settings');
      if (!settings) return;

      const recordDevTools = settings?.devtoolsRecording;

      if (recordDevTools) store.dispatch(storeRecordingTab({ tabId }));
      // @ts-ignore
      //TODO: this checks only work if not Present if it is present already then what?
      networkListeners = recordDevTools ? captureNetworkRequests() : {};

      chrome.tabs.sendMessage(tabId, {
        action: 'startDevtoolsCapture',
        recordDevTools,
      });
    }
  } catch (error) {
    console.error('Not able to capture Devtools ', error);
  }
}

export async function stopDevtoolsCapture(tabId, confirmed = false) {
  try {
    if (tabId && tabId !== -1) {
      const currentTab = await getCurrentTabDetails(tabId);
      if (!currentTab) return;

      const isInstantReplay = await shouldInstantReplayRecord(currentTab.url);
      if (confirmed || !isInstantReplay) {
        const settings: any = await localStorage.get('settings');
        const recordDevTools = settings?.devtoolsRecording;
        recordDevTools && removeNetworkRequestListeners(networkListeners);

        chrome.tabs.sendMessage(tabId, {
          action: 'stopDevtoolsCapture',
          recordDevTools,
        });
      }
    }
  } catch (error) {
    console.error('Can Not Stop Devtools', error);
  }
}

const requestQueue = [];
let processingQueue = false;
const BATCH_SIZE = 40; // Process 40 requests at a time
const PROCESSING_INTERVAL = 800; // Process every 800ms
const MIN_ALARM_PERIOD_MINUTES = 1; // Chrome's minimum for periodic alarms (60 seconds)
const tabRequests = {};

// Cache for shouldRecordDevTools to prevent redundant async calls on every network request
const devToolsRecordingCache = new Map();
const CACHE_TTL = 2000; // 2 seconds cache

const shouldRecordDevToolsCached = async (tabId) => {
  const now = Date.now();

  // Check if we have a cached result
  if (devToolsRecordingCache.has(tabId)) {
    const cached = devToolsRecordingCache.get(tabId);

    // If cache is still valid (less than 2 seconds old)
    if (now - cached.timestamp < CACHE_TTL) {
      return cached.shouldRecord;
    }
  }

  // Cache expired or doesn't exist, do the real check
  const shouldRecord = await shouldRecordDevTools(tabId);

  // Store in cache with timestamp
  devToolsRecordingCache.set(tabId, {
    shouldRecord,
    timestamp: now,
  });

  return shouldRecord;
};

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
    processRequestDetails(tabRequests[tabId], request);
  }
};

const batchUpdateHeaders = (tabId, headersRequests) => {
  if (!tabRequests[tabId]) {
    tabRequests[tabId] = [];
  }

  // Process all header requests in batch
  for (const request of headersRequests) {
    updateRequestHeaders(tabRequests[tabId], request);
  }
};

const batchProcessResponses = async (tabId, responses) => {
  if (!tabRequests[tabId]) {
    tabRequests[tabId] = [];
  }

  // Process all responses in batch
  for (const response of responses) {
    await processResponseDetails(tabRequests[tabId], response);
  }
};

// Helper to trigger processing with debouncing
let processingTimeout: ReturnType<typeof setTimeout> | null = null;
const scheduleProcessing = () => {
  if (processingTimeout) return; // Already scheduled

  processingTimeout = setTimeout(() => {
    processingTimeout = null;
    processRequestQueue();
  }, PROCESSING_INTERVAL);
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
      scheduleProcessing();
    }
  }
};

// Use Chrome Alarms API instead of setInterval for service worker compatibility
// Service workers can be terminated, but alarms persist and will wake up the worker
// Note: Chrome requires minimum 1 minute for periodic alarms, so we use alarms as a fallback
// and scheduleProcessing() for immediate processing every 800ms when items are added
chrome.alarms.create('processRequestQueue', {
  periodInMinutes: MIN_ALARM_PERIOD_MINUTES, // Minimum 1 minute required by Chrome
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'processRequestQueue') {
    processRequestQueue();
  }
});

// Cleanup mechanism for request data
const cleanupOldRequests = async () => {
  const recordingMode = store.getState().recording.mode;
  if (
    recordingMode !== captureTypes.FULL_SCREEN &&
    recordingMode !== captureTypes.CURRENT_TAB
  ) {
    const settings = (await localStorage.get('settings')) as any;
    const replayDuration = settings?.replayDuration || 5; // Default to 5 minutes if not set which is max
    if (!replayDuration) return;

    const requestRetentionTime = replayDuration * 60 * 1000;

    // Only run cleanup if its instant replay
    const now = new Date().getTime();

    Object.keys(tabRequests).forEach((tabId) => {
      // Filter out requests older than requestRetentionTime
      const oldestAllowedTime = now - requestRetentionTime;

      // Keep only recent requests
      tabRequests[tabId] = tabRequests[tabId].filter(
        (req) => req.startTime && req.startTime > oldestAllowedTime
      );

      // If the tab has no requests left, delete the entry
      if (tabRequests[tabId].length === 0) {
        delete tabRequests[tabId];
      }
    });
  }
};

// Run cleanup periodically using chrome.alarms for service worker compatibility
chrome.alarms.create('cleanupOldRequests', {
  periodInMinutes: MIN_ALARM_PERIOD_MINUTES, // Minimum 1 minute required by Chrome
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'cleanupOldRequests') {
    cleanupOldRequests();
  }
});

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
        const shouldRecord = await shouldRecordDevToolsCached(
          requestDetails.tabId
        );

        if (shouldRecord) {
          requestDetails.startTime = new Date().getTime();

          // Only queue for batch processing
          requestQueue.push({
            tabId,
            type: 'requests',
            data: requestDetails,
          });

          // Initialize tab requests array if needed
          if (!tabRequests[tabId]) {
            tabRequests[tabId] = [];
          }

          // Schedule immediate processing
          scheduleProcessing();
        }
      }
    } catch (error) {
      console.error('Error in onBeforeRequestListener:', error);
    }
  };

  listeners.onBeforeSendHeadersListener = async (requestDetails) => {
    try {
      const state = store.getState();
      const TabIds = state.recording.recordingTabIds;
      const recordingMood = state.recording.mode;

      if (shouldProcess(recordingMood, TabIds, requestDetails)) {
        const shouldRecord = await shouldRecordDevToolsCached(
          requestDetails.tabId
        );

        if (shouldRecord) {
          const { tabId } = requestDetails;
          if (tabId !== -1) {
            // Queue with correct type
            requestQueue.push({
              tabId,
              type: 'headers',
              data: requestDetails,
            });

            // Schedule immediate processing
            scheduleProcessing();
          }
        }
      }
    } catch (error) {
      console.error('Error in onBeforeSendHeadersListener:', error);
    }
  };

  listeners.onCompletedListener = async (responseDetails) => {
    try {
      const state = store.getState();
      const TabIds = state.recording.recordingTabIds;
      const recordingMood = state.recording.mode;

      if (shouldProcess(recordingMood, TabIds, responseDetails)) {
        const shouldRecord = await shouldRecordDevToolsCached(
          responseDetails.tabId
        );

        if (shouldRecord) {
          const { tabId } = responseDetails;
          if (tabId !== -1) {
            requestQueue.push({
              tabId,
              type: 'responses',
              data: responseDetails,
            });

            // Schedule immediate processing
            scheduleProcessing();
          }
        }
      }
    } catch (error) {
      console.error('Error in onCompletedListener:', error);
    }
  };

  chrome.webRequest?.onBeforeRequest.addListener(
    listeners.onBeforeRequestListener,
    { urls: ['<all_urls>'] },
    ['requestBody', 'extraHeaders']
  );

  chrome.webRequest?.onBeforeSendHeaders.addListener(
    listeners.onBeforeSendHeadersListener,
    { urls: ['<all_urls>'] },
    ['requestHeaders', 'extraHeaders']
  );

  chrome.webRequest?.onCompleted.addListener(
    listeners.onCompletedListener,
    { urls: ['<all_urls>'] },
    ['responseHeaders']
  );

  return listeners;
};

// Add cleanup on tab close
chrome.tabs.onRemoved.addListener((tabId) => {
  // Clean up network requests
  delete tabRequests[tabId];
  // Clean up recording cache
  devToolsRecordingCache.delete(tabId);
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
