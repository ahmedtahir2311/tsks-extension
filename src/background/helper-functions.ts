import {
  clearConsoles,
  clearNetworkRequests,
  clearUserActions,
  setRecordingTabId,
} from '../store/actions';
import store from '../store/store';
import { storeDataChromeStorage } from '../utils/access-token-util';
import { getMetaInfo, receivingRequest, getAllDataFromModal } from './services';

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

export const getGeolocationDetails = async () => {
  const location = await storeDataChromeStorage.get('location');
  return String(location);
};

export const getPersonalInformation = async () => {
  const personalData = await storeDataChromeStorage.get('personalData');
  return personalData;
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

// Function to capture screenshot and send message
export const captureAndSendMessage = async (
  activeTab,
  type,
  delay,
  selectionDimensions,
  croppedScreenshot
) => {
  const extensionData = await chrome.storage.local.get('extensionData');
  const extensionSetting = extensionData?.extensionData || {};
  switch (type) {
    case 'captureScreenShot':
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(activeTab?.windowId, {
            format: 'png',
          })
          .then((capturedUrl) => {
            chrome.tabs.sendMessage(activeTab.id, {
              action: type,
              data: { type: type, captureUrl: capturedUrl },
              extensionSetting: extensionSetting,
            });
          })
          .catch((error) => {
            // Handle any errors that occur during capture
            console.error('Error capturing the tab: ', error);
          });
      }, delay * 1000);
      break;
    case 'captureFullPageScreenshot':
      setTimeout(() => {
        captureFullPage(activeTab.id, activeTab?.windowId, (images) => {
          chrome.tabs.sendMessage(activeTab.id, {
            action: type,
            data: { type: type, imageUrls: images },
            extensionSetting: extensionSetting,
          });
        });
      }, delay * 1000);
      break;
    case 'captureSelectedArea':
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(activeTab?.windowId, {
            format: 'png',
          })
          .then((capturedUrl) => {
            chrome.scripting.executeScript({
              target: { tabId: activeTab.id },
              args: [capturedUrl, selectionDimensions],
              func: (capturedUrl, selectionDimensions) => {
                const img = new Image();
                img.src = capturedUrl;
                img.onload = () => {
                  const scalingFactor = window.devicePixelRatio || 1;
                  const canvas = document.createElement('canvas');

                  canvas.width = selectionDimensions.width * scalingFactor;
                  canvas.height = selectionDimensions.height * scalingFactor;
                  const ctx = canvas.getContext('2d');

                  ctx.drawImage(
                    img,
                    selectionDimensions.x * scalingFactor,
                    selectionDimensions.y * scalingFactor,
                    selectionDimensions.width * scalingFactor,
                    selectionDimensions.height * scalingFactor,
                    0,
                    0,
                    selectionDimensions.width * scalingFactor,
                    selectionDimensions.height * scalingFactor
                  );

                  const croppedImageUrl = canvas.toDataURL();
                  chrome.runtime.sendMessage({
                    action: 'screenshotAction',
                    data: {
                      type: 'screenshotCropped',
                      croppedImageUrl: croppedImageUrl,
                    },
                  });
                  return croppedImageUrl;
                };
              },
            });
          });
      }, delay * 1000 || 300);
      break;
    case 'screenshotCropped':
      chrome.tabs.sendMessage(activeTab.id, {
        action: 'captureScreenShot',
        data: { type: type, captureUrl: croppedScreenshot },
        extensionSetting: extensionSetting,
      });
      break;
    default:
      break;
  }
};

function captureFullPage(tabId, windowId, callback) {
  let images = [];
  let attemptToScrollPastEnd = false;

  function scrollToTop(cb) {
    chrome.scripting.executeScript(
      {
        target: { tabId: tabId },
        func: () => {
          function findOutermostOverflowElement() {
            try {
              const elementsToCheck = [document.body];

              while (elementsToCheck.length > 0) {
                const currentElement = elementsToCheck.shift();

                const computedStyle = window.getComputedStyle(currentElement);
                if (
                  computedStyle.overflow === 'scroll' ||
                  computedStyle.overflow === 'auto'
                ) {
                  if (computedStyle.display !== 'none') {
                    var hasVerticalScrollbar =
                      currentElement.scrollHeight > currentElement.clientHeight;
                    if (hasVerticalScrollbar) return currentElement;
                  }
                }

                const childElements = currentElement.children;
                for (let i = 0; i < childElements.length; i++) {
                  // @ts-ignore
                  elementsToCheck.push(childElements?.[i]);
                }
              }

              return null;
            } catch (err) {
              console.error(err);
              return null;
            }
          }
          const outermostOverflow = findOutermostOverflowElement();
          if (outermostOverflow) {
            outermostOverflow.scrollTo(0, 0);
          } else {
            window.scrollTo(0, 0);
          }
        },
      },
      cb
    );
  }

  function scrollAndCapture() {
    chrome.scripting.executeScript(
      {
        target: { tabId: tabId },
        func: () => {
          function findOutermostOverflowElement() {
            try {
              const elementsToCheck = [document.body];

              while (elementsToCheck.length > 0) {
                const currentElement = elementsToCheck.shift();

                const computedStyle = window.getComputedStyle(currentElement);
                if (
                  computedStyle.overflow === 'scroll' ||
                  computedStyle.overflow === 'auto'
                ) {
                  if (computedStyle.display !== 'none') {
                    var hasVerticalScrollbar =
                      currentElement.scrollHeight > currentElement.clientHeight;
                    if (hasVerticalScrollbar) return currentElement;
                  }
                }

                const childElements = currentElement.children;
                for (let i = 0; i < childElements.length; i++) {
                  // @ts-ignore
                  elementsToCheck.push(childElements?.[i]);
                }
              }

              return null;
            } catch (err) {
              console.error(err);
              return null;
            }
          }
          const outermostOverflow = findOutermostOverflowElement();

          let data = {
            scrollHeight: document.body.scrollHeight,
            scrollTop:
              document.documentElement.scrollTop || document.body.scrollTop,
            windowHeight: window.innerHeight,
          };

          if (outermostOverflow) {
            data.scrollHeight = outermostOverflow.scrollHeight;
            data.scrollTop = outermostOverflow.scrollTop;
            data.windowHeight = outermostOverflow.clientHeight;
          }

          return data;
        },
      },
      ([result]) => {
        const { scrollHeight, scrollTop, windowHeight } = result.result;

        chrome.tabs.captureVisibleTab(
          windowId,
          { format: 'png' },
          (dataUrl) => {
            images.push(dataUrl);

            if (attemptToScrollPastEnd) {
              callback(images);
              return;
            }

            if (scrollTop + windowHeight >= scrollHeight - 1) {
              attemptToScrollPastEnd = true;
            }

            chrome.scripting.executeScript(
              {
                target: { tabId: tabId },
                func: (windowHeight, scrollTop) => {
                  function findOutermostOverflowElement() {
                    try {
                      const elementsToCheck = [document.body];

                      while (elementsToCheck.length > 0) {
                        const currentElement = elementsToCheck.shift();

                        const computedStyle =
                          window.getComputedStyle(currentElement);
                        if (
                          computedStyle.overflow === 'scroll' ||
                          computedStyle.overflow === 'auto'
                        ) {
                          if (computedStyle.display !== 'none') {
                            var hasVerticalScrollbar =
                              currentElement.scrollHeight >
                              currentElement.clientHeight;
                            if (hasVerticalScrollbar) return currentElement;
                          }
                        }

                        const childElements = currentElement.children;
                        for (let i = 0; i < childElements.length; i++) {
                          // @ts-ignore
                          elementsToCheck.push(childElements?.[i]);
                        }
                      }

                      return null;
                    } catch (err) {
                      console.error(err);
                      return null;
                    }
                  }
                  const outermostOverflow = findOutermostOverflowElement();
                  // Scroll the outermost element
                  if (outermostOverflow) {
                    const newScrollPosition =
                      scrollTop + outermostOverflow.clientHeight;
                    outermostOverflow.scrollTo(0, newScrollPosition);
                  } else {
                    window.scrollBy(0, windowHeight);
                  }
                },
                args: [windowHeight, scrollTop],
              },
              () => {
                // Give the page a moment to react to the scroll
                setTimeout(() => {
                  if (attemptToScrollPastEnd) {
                    callback(images); // If this was our check after attempting to scroll past the end, we're truly done.
                  } else {
                    scrollAndCapture(); // Otherwise, attempt the next capture.
                  }
                }, 1000); // Adjust timeout as necessary to ensure the page has time to scroll/load
              }
            );
          }
        );
      }
    );
  }

  scrollToTop(() => scrollAndCapture());
}

export const sendSettingData = async (request, sender) => {
  return chrome.storage.local.set({ extensionData: request.data });
};
export const getSettingData = async (request, sender) => {
  const data = await chrome.storage.local.get('extensionData');
  return data.extensionData;
};

export const checkChecks = async (request, sender) => {
  try {
    const metaInfo = await getMetaInfo(sender);
    const { consoles, networkRequests, userActions, tabs } = store.getState();
    const generalInfo = await getAllDataFromModal();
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
          generalInfo: {
            ...generalInfo,
            ...request.data.generalInfo,
          },
          consoles,
          network: networkRequests,
          actions: userActions,
          tabs,
          metaInfo,
        }),
        headers: headers,
      }
    );
    const responseData = await res.json();

    if (res.ok) {
      store.dispatch(setRecordingTabId(null));
      store.dispatch(clearConsoles());
      store.dispatch(clearNetworkRequests());
      store.dispatch(clearUserActions());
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

export const processResponseDetails = async (tabRequests, responseDetails) => {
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
