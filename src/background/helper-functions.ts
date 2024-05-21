import { API_BASE_URL } from '../constants/secrets';

import {
  capturingState,
  clearDevtools,
  setExtensionSettings,
  setPersonalInfo,
  setRecordingTabId,
  setTabsData,
} from '../store/actions';

import store from '../store/store';
import { stopDevtoolsCapture } from './scripts';
import { receivingRequest } from './services';

let executionStop = false;

// Function to capture screenshot and send message
export const captureAndSendMessage = async (
  activeTab,
  type,
  delay,
  selectionDimensions,
  croppedScreenshot
) => {
  executionStop = false;
  switch (type) {
    case 'captureScreenShot':
      setTimeout(() => {
        chrome.tabs
          .captureVisibleTab(activeTab?.windowId, {
            format: 'png',
          })
          .then((capturedUrl) => {
            store.dispatch(
              capturingState({
                isSelecting: false,
                isCaptured: true,
                isDelayed: false,
                capturedUrl,
                captureTabId: activeTab.id,
                delay: 0,
                type: 'Screenshot',
              })
            );
            chrome.tabs.sendMessage(activeTab.id, {
              action: type,
              data: { type: type, captureUrl: capturedUrl },
            });
          })
          .catch((error) => {
            // Handle any errors that occur during capture
            console.error('Error capturing the tab: ', error);
          });
      }, (delay + 0.5) * 1000);
      break;
    case 'captureFullPageScreenshot':
      setTimeout(() => {
        store.dispatch(
          capturingState({
            isSelecting: true,
            isCaptured: false,
            isDelayed: false,

            delay: 0,
            type: 'Screenshot',
          })
        );
        captureFullPage(activeTab.id, activeTab?.windowId, (images) => {
          store.dispatch(
            capturingState({
              isSelecting: false,
              isCaptured: true,
              isDelayed: false,
              captureTabId: activeTab.id,

              capturedUrl: images,
              delay: 0,
              type: 'Screenshot',
            })
          );
          chrome.tabs.sendMessage(activeTab.id, {
            action: type,
            data: { type: type, imageUrls: images },
          });
        });
      }, (delay + 0.5) * 1000);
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
                };
              },
            });
          });
      }, (delay + 0.5) * 1000 || 300);
      break;
    case 'screenshotCropped':
      store.dispatch(
        capturingState({
          isSelecting: false,
          isCaptured: true,
          isDelayed: false,
          captureTabId: activeTab.id,

          capturedUrl: croppedScreenshot,
          delay: 0,
          type: 'Screenshot',
        })
      );
      chrome.tabs.sendMessage(activeTab.id, {
        action: 'captureScreenShot',
        data: { type: type, captureUrl: croppedScreenshot },
      });
      break;
    default:
      break;
  }
};

export const stopScreenshotExecution = () => {
  executionStop = true;
  return 'data';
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
    if (!executionStop) {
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
  }

  scrollToTop(() => scrollAndCapture());
}

export const sendSettingData = async (request) => {
  return store.dispatch(setExtensionSettings(request.data));
};

export const getSettingData = async () => {
  const states = store.getState();
  return states.extensionSettings;
};

export const checkChecks = async (request, sender) => {
  try {
    const states = store.getState();
    const extensionSetting = states?.extensionSettings || {};
    const { tabs = [], devTools = {} } = states;
    const recordDevTools = extensionSetting.devtoolsRecording;

    let devtools = devTools;

    if (recordDevTools) {
      for (const tab of tabs) {
        if (tab && devtools[tab?.tabId]) {
          if (!devtools?.[tab?.tabId]?.tabInfo) {
            devtools[tab.tabId].tabInfo = [];
          }

          devtools?.[tab?.tabId] && devtools?.[tab?.tabId]?.tabInfo?.push(tab);
        }
      }
    }

    const location = await getLocation();
    const token = await chrome.storage.local.get('accessToken');
    const AuthorizationToken = token.accessToken || states.accessToken;
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token?.accessToken) {
      headers['Authorization'] = AuthorizationToken;
    }
    const res = await fetch(`${API_BASE_URL}/api/checks/create-check`, {
      method: 'POST',
      body: JSON.stringify({
        url: request.data.deviceInfo?.url,
        device: request.data?.deviceInfo?.device,
        browser: request.data?.deviceInfo?.browser,
        viewPortSize: request?.data?.deviceInfo?.viewPortSize,
        networkSpeed: request?.data?.deviceInfo?.networkSpeed,
        country: location,
        devtools,
        ...(request?.data?.comment ? { comment: request?.data?.comment } : {}),
        ...(request?.data?.file?.length ? { file: request?.data?.file } : {}),
        type: request.data.type,
        source: request.data.source,
        duration: request.data.duration,
        recStartTime: request.data.recStartTime,
        recEndTime: request.data.recEndTime,
        pauseTimes: request.data.pauseTimes,
        resumeTimes: request.data.resumeTimes,
        startTime: request.data.startTime,
        endTime: request.data.endTime,
        shouldCreatePublicLink: extensionSetting.linkType === 'Public',
      }),
      headers: headers,
    });
    const responseData = await res.json();

    if (res.ok) {
      store.dispatch(setRecordingTabId(null));
      store.dispatch(clearDevtools());

      chrome.scripting.executeScript({
        target: { tabId: sender.tab.id },
        func: (link, shouldOpenInNextTab) => {
          navigator.clipboard
            .writeText(link)
            .then(function () {})
            .catch(function (error) {
              console.error('Error copying text to clipboard: ', error);
            });

          if (shouldOpenInNextTab) window.open(link, '_blank');
        },
        args: [responseData?.link, extensionSetting?.openInNewTab || false],
      });

      return { msg: responseData.msg }; // Return the response if the request was successful
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || 'Network Error'; // Extract the error message
      console.error('Error:', errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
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
    const timestamp = new Date().getTime();
    tabRequests[indexToUpdate] = {
      ...tabRequests[indexToUpdate],
      ...responseDetails,
      createdAt: timestamp,
      endTime: new Date().getTime(),
    };

    receivingRequest({ data: tabRequests, tabId: responseDetails.tabId });
  }
};

export const getAndStoreBasicData = async (change?: boolean) => {
  let queryOptions = { active: true, lastFocusedWindow: true };
  chrome.tabs.query(queryOptions, async ([tab]) => {
    if (
      tab &&
      !tab?.url?.startsWith('chrome://') &&
      !tab?.url?.startsWith('https://chrome.google.com/webstore')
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

export const getExtensionData = async () => {
  try {
    const states = store.getState();
    const token = await chrome.storage.local.get('accessToken');
    const AuthorizationToken = token.accessToken || states.accessToken;

    if (!AuthorizationToken) {
      return;
    }

    const headers = {
      'Content-Type': 'application/json',
    };

    if (token?.accessToken) {
      headers['Authorization'] = AuthorizationToken;
    }

    const res = await fetch(
      `${API_BASE_URL}/api/extension/get-extension-data`,
      {
        method: 'GET',

        headers: headers,
      }
    );
    const responseData = await res.json();
    if (res.ok && responseData?.extension) {
      console.log({ responseData });

      store.dispatch(setExtensionSettings(responseData?.extension));

      return responseData?.extension;
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || 'Network Error'; // Extract the error message
      console.error(errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};
export const getPersonalInformation = async () => {
  try {
    const states = store.getState();
    const token = await chrome.storage.local.get('accessToken');
    const AuthorizationToken = token.accessToken || states.accessToken;

    if (!AuthorizationToken) {
      return;
    }

    const headers = {
      'Content-Type': 'application/json',
    };

    if (token?.accessToken) {
      headers['Authorization'] = AuthorizationToken;
    }

    const res = await fetch(`${API_BASE_URL}/api/extension/get-my-data`, {
      method: 'GET',

      headers: headers,
    });
    const responseData = await res.json();
    if (res.ok && responseData?.user) {
      store.dispatch(
        setPersonalInfo({
          ...responseData?.user,
        })
      );
      return responseData?.user;
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || 'Network Error'; // Extract the error message
      console.error(errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};

export async function injectContentScript(tabId: number) {
  try {
    // Attempt to execute a small script to check if your content script is loaded

    await chrome.scripting
      .executeScript({
        target: { tabId: tabId },
        func: () => {
          return window.hasOwnProperty('crosscheckExtensionCSLoaded');
        },
      })
      .then((results) => {
        // Check if the script is already loaded based on the results
        if (results[0].result) {
          console.warn('Content script already injected.');
        } else {
          console.log('Injecting content script.');
          // If not loaded, inject the content script
          chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['assets/content-script.tsx-loader.js'],
          });
        }
      })
      .catch((error) => {
        console.error('Error injecting content script: ', error);
      });
  } catch (error) {
    console.error('Error injecting content script: ', error);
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

const getLocation = async () => {
  return new Promise((resolve, reject) => {
    try {
      chrome.storage.local.get('location', async (result) => {
        if (chrome.runtime.lastError) {
          reject('Error fetching location details');
          return;
        }
        if (typeof result?.location !== 'string') {
          const response = await fetch('http://ip-api.com/json');
          if (!response.ok) {
            reject('Error fetching location details');
          }
          const data = await response.json();
          const { country, city } = data;
          let location = `${country}`;
          if (city && country) {
            location = `${city}, ${country}`;
          }
          chrome.storage.local.set({ location }, () => {
            if (chrome.runtime.lastError) {
              reject('Error fetching location details');
              return;
            } else {
              resolve(location);
              return;
            }
          });
        } else {
          const { location } = result;
          resolve(location);
          return;
        }
      });
    } catch (error) {
      reject('Error fetching location details');
      return;
    }
  });
};
