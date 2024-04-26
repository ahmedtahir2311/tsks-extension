import { API_BASE_URL } from "../constants/secrets";
import CaptureScreenshot from "../extension-ui/components/capture-screenshot";

import {
  clearConsoles,
  clearNetworkRequests,
  clearUserActions,
  setRecordingTabId,
  storeCaptureUrl,
  storeDelay,
} from "../store/actions";
import store from "../store/store";
import { storeDataChromeStorage } from "../utils/access-token-util";
import {
  getMetaInfo,
  receivingRequest,
  getAllDataFromModal,
  closeAlreadyOpenPage,
} from "./services";

//get current Tab URL
export const getCurrentTabURL = async () => {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const currentTabURL = tabs[0].url;
  return currentTabURL;
};

//get platformInfo
function getOSVersion() {
  const userAgent = navigator.userAgent;
  let osVersion = "";
  if (userAgent.includes("Windows NT")) {
    osVersion = userAgent.split("Windows NT")[1].split(";")[0];
  } else if (userAgent.includes("Mac OS X")) {
    osVersion = userAgent.split("Mac OS X")[1].split(")")[0];
  } else if (userAgent.includes("Linux")) {
    osVersion = "Linux";
  } else {
    osVersion = "";
  }
  return osVersion.replace(/_/g, ".");
}

export const platformInfoHandler = async () => {
  const platformInfo = await chrome.runtime.getPlatformInfo();
  const platformNameMap = {
    mac: "Mac OS",
    win: "Windows",
    android: "Android",
    cros: "Chrome OS",
    linux: "Linux",
    openbsd: "OpenBSD",
  };
  const formattedDeviceInfo = `${
    platformNameMap[platformInfo.os] || platformInfo.os
  } (${platformInfo.arch}) ${getOSVersion()}`;
  return formattedDeviceInfo;
};

//get BrowserInfo
export function getBrowserInfo() {
  const userAgent = navigator.userAgent;
  let browserName = navigator.appName;
  let fullVersion = "";

  if (userAgent.includes("OPR/")) {
    browserName = "Opera";
    fullVersion = userAgent.split("OPR/")[1].split(" ")[0];
  } else if (userAgent.includes("Edg/")) {
    browserName = "Microsoft Edge";
    fullVersion = userAgent.split("Edg/")[1].split(" ")[0];
  } else if (userAgent.includes("Chrome")) {
    browserName = "Chrome";
    fullVersion = userAgent.split("Chrome/")[1].split(" ")[0];
  } else if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) {
    browserName = "Safari";
    fullVersion = userAgent.split("Version/")[1].split(" ")[0];
  } else if (userAgent.includes("Firefox")) {
    browserName = "Firefox";
    fullVersion = userAgent.split("Firefox/")[1].split(" ")[0];
  } else if (userAgent.includes("MSIE")) {
    browserName = "Internet Explorer";
    fullVersion = userAgent.split("MSIE ")[1].split(";")[0];
  } else if (userAgent.includes("Trident")) {
    browserName = "Internet Explorer";
    fullVersion = userAgent.split("rv:")[1].split(")")[0];
  } else {
    fullVersion = "unknown";
  }

  if (fullVersion == "unknown" || fullVersion == "") {
    fullVersion = navigator.appVersion;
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
  const location = await storeDataChromeStorage.get("location");
  return String(location);
};

export const getPersonalInformation = async () => {
  const personalData = await storeDataChromeStorage.get("personalData");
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
  if (navigator && "connection" in navigator) {
    const { downlink, effectiveType } =
      navigator.connection as NetworkInformation;
    let connectionSpeed = "";
    if (downlink <= 0 || !downlink) {
      connectionSpeed = "No Internet";
    } else if (downlink <= 10) {
      connectionSpeed = "Slow";
    } else if (downlink >= 10 && downlink <= 100) {
      connectionSpeed = "Medium";
    } else if (downlink >= 100) {
      connectionSpeed = "Fast";
    }
    return `${connectionSpeed} (${effectiveType})`;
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
  switch (type) {
    case "captureScreenShot":
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(activeTab?.windowId, {
            format: "png",
          })
          .then((capturedUrl) => {
            chrome.tabs.sendMessage(activeTab.id, {
              action: type,
              data: { type: type, captureUrl: capturedUrl },
            });
          })
          .catch((error) => {
            // Handle any errors that occur during capture
            console.error("Error capturing the tab: ", error);
          });
      }, delay * 1000);
      break;
    case "captureFullPageScreenshot":
      setTimeout(() => {
        captureFullPage(activeTab.id, activeTab?.windowId, (images) => {
          chrome.tabs.sendMessage(activeTab.id, {
            action: type,
            data: { type: type, imageUrls: images },
          });
        });
      }, delay * 1000);
      break;
    case "captureSelectedArea":
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(activeTab?.windowId, {
            format: "png",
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
                  const canvas = document.createElement("canvas");

                  canvas.width = selectionDimensions.width * scalingFactor;
                  canvas.height = selectionDimensions.height * scalingFactor;
                  const ctx = canvas.getContext("2d");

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
                  // console.log({ croppedImageUrl });
                  chrome.runtime.sendMessage({
                    action: "screenshotAction",
                    data: {
                      type: "screenshotCropped",
                      croppedImageUrl: croppedImageUrl,
                    },
                  });
                };
              },
            });
          });
      }, delay * 1000 || 300);
      break;
    case "screenshotCropped":
      console.log("called in");

      chrome.tabs.sendMessage(activeTab.id, {
        action: "captureScreenShot",
        data: { type: type, captureUrl: croppedScreenshot },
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
                  computedStyle.overflow === "scroll" ||
                  computedStyle.overflow === "auto"
                ) {
                  if (computedStyle.display !== "none") {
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
                  computedStyle.overflow === "scroll" ||
                  computedStyle.overflow === "auto"
                ) {
                  if (computedStyle.display !== "none") {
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
          { format: "png" },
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
                          computedStyle.overflow === "scroll" ||
                          computedStyle.overflow === "auto"
                        ) {
                          if (computedStyle.display !== "none") {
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
  const data = await chrome.storage.local.get("extensionData");
  return data.extensionData;
};

// export const checkChecks = async (request, sender) => {
//   try {
//     const extensionData = await chrome.storage.local.get("extensionData");
//     const extensionSetting = extensionData?.extensionData || {};
//     const { consoles, networkRequests, userActions, tabs } = store.getState();
//     const generalInfo = await getAllDataFromModal();
//     const token = await chrome.storage.local.get("accessToken");
//     const headers = {
//       "Content-Type": "application/json",
//     };

//     if (token?.accessToken) {
//       headers["Authorization"] = token.accessToken;
//     }
//     const res = await fetch(`${API_BASE_URL}/api/checks/create-check`, {
//       method: "POST",
//       body: JSON.stringify({
//         url: generalInfo.url,
//         device: generalInfo.device,
//         browser: generalInfo.browser,
//         viewPortSize: request.data.viewPortSize,
//         networkSpeed: generalInfo.networkSpeed,
//         country: request.data.country,
//         devtools: {
//           networks: networkRequests,
//           consoles: consoles,
//           actions: userActions,
//           tabs: tabs,
//         },
//         type: request.data.type,
//         source: request.data.source,
//         duration: request.data.duration,
//         recStartTime: request.data.recStartTime,
//         recEndTime: request.data.recEndTime,
//         pauseTimes: request.data.pauseTimes,
//         resumeTimes: request.data.resumeTimes,
//         startTime: request.data.startTime,
//         endTime: request.data.endTime,
//       }),
//       headers: headers,
//     });
//     const responseData = await res.json();

//     if (res.ok) {
//       store.dispatch(setRecordingTabId(null));
//       store.dispatch(clearConsoles());
//       store.dispatch(clearNetworkRequests());
//       store.dispatch(clearUserActions());
//       store.dispatch(storeCaptureUrl(""));

//       closeAlreadyOpenPage();
//       return extensionSetting.openInNewTab ? responseData.link : null; // Return the response if the request was successful
//     } else {
//       return null;
//     }
//   } catch (error) {
//     return null;
//   }
// };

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
    };

    receivingRequest({ data: tabRequests, tabId: responseDetails.tabId });
  }
};

//ahmed
export const captureAndStoreInRedux = async (
  lastActiveTab,
  lastActiveWindow,
  subAction,
  delay,
  callback,
  selectionDimensions
) => {
  switch (subAction) {
    case "captureFullArea":
      setTimeout(() => {
        captureFullPage(lastActiveTab, lastActiveWindow, (images) => {
          store.dispatch(storeCaptureUrl(images));
          // store.dispatch(storeDelay(0));
          callback();
          // chrome.tabs.sendMessage(lastActiveTab, {
          //   action: type,
          //   data: { type: type, imageUrls: images },
          // });
        });
      }, (delay + 0.5) * 1000);
      break;

    case "captureVisibleArea":
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(lastActiveWindow, {
            format: "png",
          })
          .then((capturedUrl) => {
            store.dispatch(storeCaptureUrl(capturedUrl));
            // store.dispatch(storeDelay(0));
            callback();
          })
          .catch((error) => {
            // Handle any errors that occur during capture
            console.error("Error capturing the tab: ", error);
          });
      }, (delay + 0.5) * 1000);
      break;
    case "captureSelectionArea":
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(lastActiveWindow, {
            format: "png",
          })
          .then(async (capturedUrl) => {
            await chrome.scripting.executeScript({
              target: { tabId: lastActiveTab },
              args: [capturedUrl, selectionDimensions],
              func: (capturedUrl, selectionDimensions) => {
                const img = new Image();
                img.src = capturedUrl;
                img.onload = () => {
                  const scalingFactor = window.devicePixelRatio || 1;
                  const canvas = document.createElement("canvas");

                  canvas.width = selectionDimensions.width * scalingFactor;
                  canvas.height = selectionDimensions.height * scalingFactor;
                  const ctx = canvas.getContext("2d");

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
                  //these Scripting is done on the Content of Webpage and it send a msg to background script
                  chrome.runtime.sendMessage({
                    action: "scriptingComplete",
                    data: {
                      subAction: "screenshotCropped",
                      croppedImageUrl: croppedImageUrl,
                    },
                  });
                };
              },
            });
          });
      }, (delay + 0.5) * 1000);
      break;

    //the case after Scripting
    case "screenshotCropped":
      await chrome.tabs.sendMessage(
        lastActiveTab, // Tab ID
        {
          action: "showIframeAndReroute",
          showIframe: true,
          route: "/screen-shot",
        }
      );
    default:
      break;
  }
};

export const checkChecks = async (request, sender) => {
  try {
    const states = store.getState();

    const {
      consoles,
      networkRequests,
      userActions,
      tabs,
      extensionSetting,
      accessToken,
      generalInfo,
    } = states;
    // const generalInfo = await getAllDataFromModal();
    const token = await chrome.storage.local.get("accessToken");
    const headers = {
      "Content-Type": "application/json",
    };

    if (token?.accessToken) {
      headers["Authorization"] = token.accessToken;
    }
    const res = await fetch(`${API_BASE_URL}/api/checks/create-check`, {
      method: "POST",
      body: JSON.stringify({
        url: generalInfo.url,
        device: generalInfo.device,
        browser: generalInfo.browser,
        viewPortSize: generalInfo.screenDimension,
        networkSpeed: generalInfo.networkSpeed,
        country: generalInfo.location || generalInfo.geoLocation,
        devtools: {
          networks: networkRequests,
          consoles: consoles,
          actions: userActions,
          tabs: tabs,
        },
        type: request.data.type,
        source: request.data.source,
        duration: request.data.duration,
        recStartTime: request.data.recStartTime,
        recEndTime: request.data.recEndTime,
        pauseTimes: request.data.pauseTimes,
        resumeTimes: request.data.resumeTimes,
        startTime: request.data.startTime,
        endTime: request.data.endTime,
      }),
      headers: headers,
    });
    const responseData = await res.json();

    if (res.ok) {
      store.dispatch(setRecordingTabId(null));
      store.dispatch(clearConsoles());
      store.dispatch(clearNetworkRequests());
      store.dispatch(clearUserActions());
      store.dispatch(clearUserActions());
      store.dispatch(storeCaptureUrl(""));

      return extensionSetting.openInNewTab ? responseData.link : null; // Return the response if the request was successful
    } else {
      return null;
    }
  } catch (error) {
    return null;
  }
};
