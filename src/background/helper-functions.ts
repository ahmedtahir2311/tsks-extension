import store from '../store/store';
import localStorage from '../utils/localstorage';
import {
  shouldInstantReplayRecord,
  shouldStartInstantReplay,
} from './helpers/instant-reply';
import { stopDevtoolsCapture } from './scripts';
import { processTabsInfo, receivingRequest } from './services/devtools';

export const processRequestDetails = (tabRequests, requestDetails) => {
  if (requestDetails.requestBody && requestDetails.requestBody.raw) {
    const rawBytes = requestDetails.requestBody.raw[0].bytes;
    if (!rawBytes) {
      return;
    }
    const requestBody = new TextDecoder().decode(rawBytes);
    if (!requestBody) {
      return;
    }
    const indexToUpdate = tabRequests?.findIndex(
      (x) => x.requestId === requestDetails.requestId
    );
    if (indexToUpdate && indexToUpdate !== -1) {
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
  if (
    indexToUpdate !== -1 &&
    indexToUpdate !== undefined &&
    tabRequests[indexToUpdate]
  ) {
    tabRequests[indexToUpdate].requestHeaders = requestDetails.requestHeaders;
  }
};

export const processResponseDetails = async (tabRequests, responseDetails) => {
  const indexToUpdate = tabRequests?.findIndex(
    (x) => x.requestId === responseDetails.requestId
  );
  if (indexToUpdate && indexToUpdate !== -1) {
    const timestamp = new Date().getTime();
    tabRequests[indexToUpdate] = {
      ...tabRequests[indexToUpdate],
      ...responseDetails,
      tabURL: tabRequests[indexToUpdate].initiator,
      createdAt: timestamp,
      endTime: new Date().getTime(),
    };

    receivingRequest({ data: tabRequests, tabId: responseDetails.tabId });
  }
};
let registeredScriptsCache = null;

// Track tabs currently being injected to prevent race conditions
const injectingTabs = new Set();

async function fetchAndCacheRegisteredScripts() {
  registeredScriptsCache = await chrome.scripting.getRegisteredContentScripts();
  return registeredScriptsCache;
}

async function registerOrUpdateContentScript(tabId) {
  try {
    // Load from cache or fetch and update cache
    const scripts =
      registeredScriptsCache || (await fetchAndCacheRegisteredScripts());

    const scriptId = `crosscheck-devtools-script-${tabId}`;
    const isScriptRegistered = scripts.some((script) => script.id === scriptId);

    const contentScriptDetails = {
      id: scriptId,
      js: ['assets/crosscheck-devtools.js'],
      persistAcrossSessions: false,
      matches: ['<all_urls>'],
      world: 'MAIN',
      runAt: 'document_start',
    };

    if (isScriptRegistered) {
      // Condition to check the necessity of updates
      const existingScript = scripts.find((script) => script.id === scriptId);
      if (existingScript.js[0] !== contentScriptDetails.js[0]) {
        //@ts-ignore
        await chrome.scripting.updateContentScripts([contentScriptDetails]);
      } else {
        // No action needed
      }
    } else {
      //@ts-ignore
      await chrome.scripting.registerContentScripts([contentScriptDetails]);
      // Update the cache if new scripts are registered
      registeredScriptsCache.push(contentScriptDetails);
    }
  } catch (err) {
    console.warn('Unexpected error', err);
  }
}

async function checkForScriptInjection(tabId) {
  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: () => {
        return {
          contentScript: !!window.hasOwnProperty('crosscheckExtensionCSLoaded'),
          injectedUi: !!window.hasOwnProperty('crosscheckUIInjectedCSLoaded'),
        };
      },
    });

    const { contentScript, injectedUi } = result?.result || {};

    if (contentScript && injectedUi) {
      console.warn('Content script already injected.');
      return;
    }

    const scriptsToInject = [];
    if (!contentScript) {
      scriptsToInject.push('assets/content-script.ts-loader.js');
    }
    if (!injectedUi) {
      scriptsToInject.push('assets/injected.content-script.tsx-loader.js');
    }

    if (scriptsToInject.length > 0) {
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: scriptsToInject,
      });
    }
  } catch (error) {
    console.error('Error injecting content script: ', error);
  }
}

export async function injectContentScript(tabId: number) {
  if (!tabId) {
    return;
  }

  // Check if the tab is an extension page - skip injection for extension pages
  try {
    const tab = await chrome.tabs.get(tabId);
    if (tab.url && tab.url.startsWith('chrome-extension://')) {
      return; // Skip injection for extension pages
    }
  } catch (error) {
    // If we can't get tab info, skip injection
    return;
  }

  // Check if already injecting to prevent race conditions
  if (injectingTabs.has(tabId)) {
    console.log('Content script injection already in progress for tab', tabId);
    return;
  }

  // Mark as currently injecting
  injectingTabs.add(tabId);

  try {
    await checkForScriptInjection(tabId);
    // // Attempt to execute a small script to check if your content script is loaded
    registerOrUpdateContentScript(tabId); // this will inject the Devtool content-script in the main world
    processTabsInfo(tabId);
    shouldStartInstantReplay(tabId); //           this should check for starting Instant Record
  } catch (error) {
    console.error('Error injecting content script: ', error);
  } finally {
    // Always remove the lock, even if there was an error
    injectingTabs.delete(tabId);
  }
}

export const removeRecordingFromTabs = async () => {
  chrome.tabs.query({}, async (tabs) => {
    tabs.forEach(async (tab) => {
      stopDevtoolsCapture(tab.id);
      await chrome.tabs.sendMessage(tab.id, {
        action: 'reset',
        data: {},
      });
    });
  });
};

export const getGeneralInfo = async (tabId) => {
  const [result] = await chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: () => {
      function getOSVersion() {
        const userAgent = navigator.userAgent;
        let osVersion = '';
        if (userAgent.includes('Windows NT')) {
          osVersion = 'Windows OS';
        } else if (userAgent.includes('Mac OS X')) {
          osVersion = 'Mac OS';
        } else if (userAgent.includes('Linux')) {
          osVersion = 'Linux OS';
        } else {
          osVersion = 'Unknown OS';
        }
        return osVersion.replace(/_/g, '.');
      }

      function getBrowserInfo() {
        const userAgent = navigator.userAgent;
        let browserName = navigator.appName;
        let fullVersion = '';

        if (userAgent.includes('OPR/')) {
          browserName = 'Opera';
          fullVersion = userAgent.split('OPR/')[1].split(' ')[0];
        } else if (userAgent.includes('Edg/')) {
          browserName = 'Microsoft Edge';
          fullVersion = userAgent.split('Edg/')[1].split(' ')[0];
        } else if (userAgent.includes('Chrome')) {
          browserName = 'Chrome';
          fullVersion = userAgent.split('Chrome/')[1].split(' ')[0];
        } else if (
          userAgent.includes('Safari') &&
          !userAgent.includes('Chrome')
        ) {
          browserName = 'Safari';
          fullVersion = userAgent.split('Version/')[1].split(' ')[0];
        } else if (userAgent.includes('Firefox')) {
          browserName = 'Firefox';
          fullVersion = userAgent.split('Firefox/')[1].split(' ')[0];
        } else if (userAgent.includes('MSIE')) {
          browserName = 'Internet Explorer';
          fullVersion = userAgent.split('MSIE ')[1].split(';')[0];
        } else if (userAgent.includes('Trident')) {
          browserName = 'Internet Explorer';
          fullVersion = userAgent.split('rv:')[1].split(')')[0];
        } else {
          fullVersion = 'unknown';
        }

        if (fullVersion == 'unknown' || fullVersion == '') {
          fullVersion = navigator.appVersion;
        }

        return `${browserName} ${fullVersion}`;
      }

      function getInternetSpeedCategory() {
        if (navigator && 'connection' in navigator) {
          const { downlink, effectiveType }: any = navigator.connection;
          let connectionSpeed = '';
          if (downlink <= 0 || !downlink) {
            connectionSpeed = 'No Internet';
          } else if (downlink <= 10) {
            connectionSpeed = 'Slow';
          } else if (downlink >= 10 && downlink <= 100) {
            connectionSpeed = 'Medium';
          } else if (downlink >= 100) {
            connectionSpeed = 'Fast';
          }
          return `${connectionSpeed} (${effectiveType})`;
        } else {
          return `Connection API not supported `;
        }
      }

      function getScreenDimensions() {
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        return `${screenWidth}x${screenHeight}`;
      }

      const viewPortSize = getScreenDimensions();
      const networkSpeed = getInternetSpeedCategory();
      const device = getOSVersion();
      const browser = getBrowserInfo();
      const url = window.location.href;
      return {
        url,
        device,
        browser,
        viewPortSize,
        networkSpeed,
      };
    },
  });

  const { url, device, browser, viewPortSize, networkSpeed } = result.result;
  return { url, device, browser, viewPortSize, networkSpeed };
};

export const getLocation = async () => {
  return new Promise((resolve, reject) => {
    try {
      localStorage.get('location').then((location) => {
        if (typeof location !== 'string') {
          fetch('http://ip-api.com/json')
            .then((response) => {
              if (!response.ok) {
                reject('Error fetching location details');
              }
              return response.json();
            })
            .then((data) => {
              const { country, city } = data;
              let location = `${country}`;
              if (city && country) {
                location = `${city}, ${country}`;
              }
              localStorage.set('location', location).then(() => {
                resolve(location);
                return;
              });
            });
        } else {
          resolve(location);
          return;
        }
      });
    } catch (error) {
      reject(error);
      return;
    }
  });
};

export const getInitialExtensionState = async () => {
  try {
    const queryInfo = { active: true, currentWindow: true };

    const res = await chrome.tabs.query(queryInfo);
    const currentTab = res[0]?.id;
    if (!currentTab) {
      return '';
    }
    const states = store.getState();
    const { recording, extensionState, initiatorTabId } = states;

    switch (extensionState) {
      case 'currentTab':
        if (recording.isRecording && initiatorTabId === currentTab) {
          return extensionState;
        } else {
          return '';
        }
      case 'fullScreen':
        if (recording.isRecording) {
          return extensionState;
        } else {
          return '';
        }
      default:
        return '';
    }
  } catch (error) {
    console.warn('No active Tab', error);
    return '';
  }
};

export const shouldRecordDevTools = async (tabId) => {
  if (!tabId || tabId === -1) {
    return false;
  }
  try {
    if (tabId && tabId !== -1) {
      const currentTab = await getCurrentTabDetails(tabId);

      if (!currentTab) return false;

      const settings: any = await localStorage.get('settings');
      const state = store.getState();

      const { devtoolsRecording } = settings || {};

      const { recording, initiatorTabId } = state;

      //case 1 if Devtools Recording is not on
      if (!devtoolsRecording) {
        return false;
      }
      // case 2 if Devtools recording is on && recording is on
      if (recording.isRecording) {
        if (
          recording.mode === 'currentTab' &&
          initiatorTabId === currentTab.id
        ) {
          return true;
        } else if (recording.mode === 'fullScreen') {
          // TODO: it should check  (TabIds.includes(tabId))
          return true;
        }
        return false;
      }
      const isInstantReplay = await shouldInstantReplayRecord(currentTab.url);

      //case 3 if Devtools recording is On && instant Replay is On
      if (isInstantReplay) {
        return true;
      }
      //case 4 all other Scenarios is false
      else {
        return false;
      }
    } else {
      return false;
    }
  } catch (error) {
    console.error(error);
    return false;
  }
};

export const filteredDevtools = (state, data, duration) => {
  try {
    if (state.recording.isRecording) {
      return data;
    } else {
      const now = Date.now();
      const maxRecordingTime = duration * 60 * 1000;

      const updatedEvents =
        data?.filter((event) => {
          return event?.createdAt && now - event.createdAt <= maxRecordingTime; // Hard coded 5 minutes limit
        }) || [];
      return updatedEvents;
    }
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const getCurrentTabDetails = async (tabId) => {
  try {
    const currentTab = await chrome.tabs.get(tabId);
    return currentTab;
  } catch (error) {
    return null;
  }
};

export function getTimestampInSeconds(
  createdAtOfConsole,
  recStartTime,
  recEndTime,
  pauseTimes,
  resumeTimes,
  startTrimSeconds,
  endTrimSeconds,
  duration
) {
  let consoleAppearanceTime = -1;
  try {
    // Adjust recording start and end times for trims
    const adjustedRecStartTime =
      recStartTime + (startTrimSeconds ? startTrimSeconds * 1000 : 0);
    const adjustedRecEndTime =
      recEndTime - (endTrimSeconds !== duration ? endTrimSeconds * 1000 : 0);

    // If the console was created before the adjusted recording start time or after the adjusted end time, it doesn't appear in the trimmed video
    if (
      createdAtOfConsole < adjustedRecStartTime ||
      createdAtOfConsole > adjustedRecEndTime
    ) {
      return null; // Console doesn't appear in the trimmed video
    }

    // Calculate initial offset from the adjusted recording start to the console creation
    consoleAppearanceTime = (createdAtOfConsole - adjustedRecStartTime) / 1000;

    // Adjust the timestamp for any pauses
    for (let i = 0; i < pauseTimes.length; i++) {
      const pauseTime = pauseTimes[i];
      const resumeTime = resumeTimes[i];

      // Only adjust for pauses that happen after the adjusted start time and before the console creation
      if (pauseTime >= adjustedRecStartTime && pauseTime < createdAtOfConsole) {
        const effectiveResumeTime =
          resumeTime < adjustedRecEndTime ? resumeTime : adjustedRecEndTime;
        // If the resume time is after the console creation, adjust only the portion up to the console creation
        if (effectiveResumeTime > createdAtOfConsole) {
          consoleAppearanceTime -= (createdAtOfConsole - pauseTime) / 1000;
        } else {
          consoleAppearanceTime -= (effectiveResumeTime - pauseTime) / 1000;
        }
      }
    }
  } catch (err) {
    console.error(err);
  }

  return isNaN(consoleAppearanceTime) || consoleAppearanceTime === null
    ? -1
    : consoleAppearanceTime;
}
