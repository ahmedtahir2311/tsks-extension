import { getMetaInfo, receivingRequest } from './services';

//get current Tab URL
export const getCurrentTabURL = async () => {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const currentTabURL = tabs[0].url;
  return currentTabURL;
};

//get platformInfo
function getOSVersion() {
  const userAgent = navigator.userAgent;
  let osVersion = '';
  if (userAgent.includes('Windows NT')) {
    osVersion = userAgent.split('Windows NT')[1].split(';')[0];
  } else if (userAgent.includes('Mac OS X')) {
    osVersion = userAgent.split('Mac OS X')[1].split(')')[0];
  } else if (userAgent.includes('Linux')) {
    osVersion = 'Linux';
  } else {
    osVersion = '';
  }
  return osVersion.replace(/_/g, '.');
}

export const platformInfoHandler = async () => {
  const platformInfo = await chrome.runtime.getPlatformInfo();
  const platformNameMap = {
    mac: 'Mac OS',
    win: 'Windows',
    android: 'Android',
    cros: 'Chrome OS',
    linux: 'Linux',
    openbsd: 'OpenBSD',
  };
  const formattedDeviceInfo = `${
    platformNameMap[platformInfo.os] || platformInfo.os
  } (${platformInfo.arch}) ${getOSVersion()} `;
  return formattedDeviceInfo;
};

//get BrowserInfo
export function getBrowserInfo() {
  const userAgent = navigator.userAgent;
  let browserName = navigator.appName;
  let fullVersion = navigator.appVersion;
  let versionOffset;

  if ((versionOffset = userAgent.indexOf('OPR')) !== -1) {
    browserName = 'Opera';
    fullVersion = userAgent.substring(versionOffset + 4);
  } else if ((versionOffset = userAgent.indexOf('Edg')) !== -1) {
    browserName = 'Microsoft Edge';
    fullVersion = userAgent.substring(versionOffset + 4);
  } else if (
    (versionOffset = userAgent.indexOf('MSIE')) !== -1 ||
    (versionOffset = userAgent.indexOf('Trident')) !== -1
  ) {
    browserName = 'Internet Explorer';
    fullVersion = userAgent.substring(
      versionOffset + (userAgent.indexOf('Trident') !== -1 ? 11 : 5)
    );
  } else if ((versionOffset = userAgent.indexOf('Chrome')) !== -1) {
    browserName = 'Chrome';
    fullVersion = userAgent.substring(versionOffset + 7);
  } else if ((versionOffset = userAgent.indexOf('Safari')) !== -1) {
    browserName = 'Safari';
    fullVersion = userAgent.substring(versionOffset + 7);
  } else if ((versionOffset = userAgent.indexOf('Firefox')) !== -1) {
    browserName = 'Firefox';
    fullVersion = userAgent.substring(versionOffset + 8);
  } else if ((versionOffset = userAgent.indexOf('Version')) !== -1) {
    fullVersion = userAgent.substring(versionOffset + 8);
  } else {
    fullVersion = userAgent.substring(userAgent.lastIndexOf('/') + 1);
  }
  return `${browserName} ${fullVersion}`;
}

//ScreenDimensions
export function getScreenDimensions() {
  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;

  return `${screenWidth}x${screenHeight}`;
}

//get GeoLocation Details
export const getGeolocationDetails = async () => {
  return new Promise((resolve, reject) => {
    if ('geolocation' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then((status) => {
        if (status.state === 'granted') {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              try {
                const locationDetails = await fetch(
                  `https://api.opencagedata.com/geocode/v1/json?q=${position.coords.latitude}+${position.coords.longitude}&key=898e0105618f47279980ce9dde234108`
                ).then((res) => res.json());

                resolve(locationDetails?.results?.[0].formatted);
              } catch (error) {
                reject('Error fetching location details');
              }
            },
            (error) => {
              reject('Error getting geolocation');
            }
          );
        } else {
          resolve('Geolocation not enabled');
        }
      });
    } else {
      reject('Geolocation API not supported');
    }
  });
};
interface NetworkInformation {
  type: string; // e.g., "wifi", "cellular", "ethernet"
  downlink: number; // estimated effective bandwidth in megabits per second
  effectiveType: string; // e.g., "slow-2g", "2g", "3g", "4g"
  // Other properties may be available depending on the browser and platform
}

//get Connection Speed and Type
export function getInternetSpeedCategory() {
  if (navigator && 'connection' in navigator) {
    const { downlink, effectiveType } =
      navigator.connection as NetworkInformation;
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
    return `${connectionSpeed} (${effectiveType}) `;
  } else {
    return `Connection API not supported `;
  }
}

let thresHoldTime = 5;
//this Function will Filter Out the existing data that has passed two minutes
export const filterOutOldData = (existingData) => {
  // Convert current time to milliseconds
  const currentTimeInMilliSeconds = new Date().getTime();
  const thresholdMilliSeconds = thresHoldTime * 60 * 1000; // 5 minutes in milliseconds #threshold

  // Filter out records where the time difference is less than or equal to 2 minutes (120,000 milliseconds)
  const filteredData = existingData.filter((record) => {
    const recordTimeStamp = new Date(record.createdAt).getTime();
    const timeDifference = currentTimeInMilliSeconds - recordTimeStamp;
    return timeDifference <= thresholdMilliSeconds;
  });

  return filteredData.length ? filteredData : [];
};

//showing of Modal on the Base of Types
export const showModalByType = async (request, sender) => {
  // Function to capture screenshot and send message
  const captureAndSendMessage = async (activeTab) => {
    const extensionData = await chrome.storage.local.get('extensionData');
    const extensionSetting = extensionData?.extensionData || {};

    console.log('----arrived', activeTab);

    const url = await chrome.tabs.captureVisibleTab(activeTab?.windowId, {
      format: 'png',
    });
    if (request.data.type === 'captureScreenShot') {
      chrome.tabs.sendMessage(activeTab.id, {
        action: request.data.type,
        data: { type: request.type, captureUrl: url },
        extensionSetting: extensionSetting,
      });
    } else if ((request.data.type = 'screenRecording')) {
      chrome.tabs.sendMessage(activeTab.id, {
        action: request.data.type,
        data: { type: request.type, captureUrl: url },
        extensionSetting: extensionSetting,
      });
    }
  };

  // Event listener for tab update
  const tabUpdateListener = (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete') {
      // If the tab is fully loaded, remove listener and capture screenshot
      chrome.tabs.onUpdated.removeListener(tabUpdateListener);
      captureAndSendMessage(tab);
    }
  };

  // Query for active tab
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const activeTab = tabs[0];
      console.log('tabs console', tabs);
      if (activeTab?.status === 'complete') {
        // If the tab is already loaded, capture screenshot and send message
        captureAndSendMessage(activeTab);
      } else {
        // If the tab is not yet loaded, wait for tab update event
        chrome.tabs.onUpdated.addListener(tabUpdateListener);
      }
    }
  );
};

export const sendSettingData = async (request, sender) => {
  thresHoldTime = request.data.replayDuration;
  return chrome.storage.local.set({ extensionData: request.data });
};
export const getSettingData = async (request, sender) => {
  const data = await chrome.storage.local.get('extensionData');
  return data.extensionData;
};

export const checkForInjection = async (sender) => {
  const extensionData = await chrome.storage.local.get('extensionData');
  const extensionSetting = extensionData?.extensionData || {};
  const enabledUrls = extensionSetting?.alwaysEnableUrls || [];

  const isMatchingUrl = enabledUrls.some((urlPattern) =>
    new RegExp(urlPattern).test(sender.tab.url)
  );

  return isMatchingUrl ? true : false;
};
export const checkChecks = async (request, sender) => {
  try {
    const metaInfo = await getMetaInfo(sender);

    const token = await chrome.storage.local.get('accessToken');
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token?.accessToken) {
      headers['Authorization'] = token.accessToken;
    }

    const res = await fetch(
      'https://api-dev.crosscheck.cloud/api/checks/create-check',
      {
        method: 'POST',
        body: JSON.stringify({
          ...request.data,
          metaInfo,
        }),
        headers: headers,
      }
    );
    const responseData = await res.json();

    if (res.ok) {
      return responseData; // Return the response if the request was successful
    } else {
      return 'No data ';
    }
  } catch (error) {
    return 'No data ';
  }
};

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

export const processResponseDetails = async (
  tabRequests,
  responseDetails,
  url
) => {
  const indexToUpdate = tabRequests?.findIndex(
    (x) => x.requestId === responseDetails.requestId
  );
  if (indexToUpdate !== -1) {
    const timestamp = new Date().toISOString();
    tabRequests[indexToUpdate] = {
      ...tabRequests[indexToUpdate],
      ...responseDetails,
      createdAt: timestamp,
    };

    receivingRequest({ data: tabRequests, tabId: responseDetails.tabId });
  }
};
