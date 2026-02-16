import {
  captureScreenshot,
  setDelayAndType,
  updateExtensionState,
} from '../../../../store/actions';
import store from '../../../../store/store';
import {
  getCurrentTabDetails,
  getGeneralInfo,
} from '../../../helper-functions';
import { startCountdown } from '../../delay';
import { setInitiatorTab } from '../../meta/meta.services';

let executionStop = false;
let lastCaptureTabId: number | null = null;

export const stopScreenshotExecutionFullPage = async (request, sender) => {
  executionStop = true;
  if (lastCaptureTabId !== null) {
    restoreFixedElements(lastCaptureTabId, () => {});
    lastCaptureTabId = null;
  }
  store.dispatch(updateExtensionState('/'));
};

export const captureFullPageScreenshot = async (request, sender) => {
  try {
    const initiatorTabId = await setInitiatorTab();
    const tab = await getCurrentTabDetails(initiatorTabId);
    if (!tab) return;
    const windowId = tab.windowId;
    const delay = request.data.delay || 0;

    executionStop = false;

    //store delay and type in redux
    store.dispatch(
      setDelayAndType({
        value: delay,
        type: 'screenshot',
      })
    );

    if (delay > 0) {
      await startCountdown(initiatorTabId, delay);
    }

    store.dispatch(updateExtensionState('capturing'));
    lastCaptureTabId = initiatorTabId;

    setTimeout(async () => {
      captureFullPage(initiatorTabId, windowId, (images, scrollData, dpr) => {
        lastCaptureTabId = null;
        // Restore fixed/sticky elements before stitching
        restoreFixedElements(initiatorTabId, () => {
          // Register the one-shot listener BEFORE executeScript to avoid a race
          // condition where the content script sends the message before the
          // listener is in place.
          const onScreenshotReady = async (message) => {
            if (message.type === 'FULL_PAGE_SCREENSHOT_READY') {
              chrome.runtime.onMessage.removeListener(onScreenshotReady);
              const deviceInfo = await getGeneralInfo(initiatorTabId);

              store.dispatch(
                captureScreenshot(
                  message.dataUrl,
                  'fullPageScreenshot',
                  deviceInfo
                )
              );
            }
          };
          chrome.runtime.onMessage.addListener(onScreenshotReady);

          chrome.scripting.executeScript({
            target: { tabId: initiatorTabId },
            func: (images = [], scrollData = [], devicePixelRatio = 1) => {
              const loadImage = (url) => {
                return new Promise((resolve, reject) => {
                  const img = new Image();
                  img.crossOrigin = 'Anonymous';
                  img.onload = () => resolve(img);
                  img.onerror = reject;
                  img.src = url;
                });
              };

              const imageLoadPromises = images.map(loadImage);

              Promise.all(imageLoadPromises)
                .then((loadedImages) => {
                  const canvas = document.createElement('canvas');
                  const ctx = canvas.getContext('2d');
                  const imageCount = loadedImages.length;

                  if (imageCount === 0) return;

                  const imgWidth = (loadedImages[0] as any).width;
                  const imgHeight = (loadedImages[0] as any).height;

                  if (imageCount === 1) {
                    canvas.width = imgWidth;
                    canvas.height = imgHeight;
                    ctx.drawImage(loadedImages[0] as any, 0, 0);
                  } else {
                    // Calculate how much new content the last frame contributes
                    const lastSD = scrollData[imageCount - 1];
                    const secondLastSD = scrollData[imageCount - 2];
                    const remainingCSSHeight =
                      lastSD.scrollHeight - secondLastSD.scrollTop - secondLastSD.windowHeight;
                    const remainingPixelHeight = Math.max(
                      1,
                      Math.round(remainingCSSHeight * devicePixelRatio)
                    );

                    const totalHeight = (imageCount - 1) * imgHeight + remainingPixelHeight;

                    canvas.width = imgWidth;
                    canvas.height = totalHeight;

                    let cumulativeHeight = 0;
                    for (let i = 0; i < imageCount - 1; i++) {
                      ctx.drawImage(loadedImages[i] as any, 0, cumulativeHeight);
                      cumulativeHeight += imgHeight;
                    }

                    // Draw the last frame: only the bottom portion with new content
                    const lastImg = loadedImages[imageCount - 1] as any;
                    const sourceY = lastImg.height - remainingPixelHeight;
                    ctx.drawImage(
                      lastImg,
                      0, sourceY, lastImg.width, remainingPixelHeight,
                      0, cumulativeHeight, lastImg.width, remainingPixelHeight
                    );
                  }

                  const mergedImageDataUrl = canvas.toDataURL('image/png');
                  chrome.runtime.sendMessage({
                    type: 'FULL_PAGE_SCREENSHOT_READY',
                    dataUrl: mergedImageDataUrl,
                  });
                })
                .catch((error) => {
                  console.error('Failed to load images:', error);
                });
            },
            args: [images || [], scrollData || [], dpr || 1],
          });
        });
      });
    }, 500);
  } catch (err) {
    console.warn('Tab not found , so recording will not start');
    return;
  }
};

function neutralizeFixedElements(tabId, cb) {
  chrome.scripting.executeScript(
    {
      target: { tabId: tabId },
      func: () => {
        const allElements = document.querySelectorAll('*');
        let count = 0;
        allElements.forEach((el: HTMLElement) => {
          if (el === document.documentElement || el === document.body) return;
          const pos = window.getComputedStyle(el).position;
          if (pos === 'fixed' || pos === 'sticky' || pos === '-webkit-sticky') {
            el.dataset.ccOriginalPosition = el.style.getPropertyValue('position');
            el.dataset.ccOriginalPositionPriority = el.style.getPropertyPriority('position');
            el.dataset.ccPositionModified = 'true';
            el.style.setProperty('position', 'absolute', 'important');
            count++;
          }
        });
        console.log('[Crosscheck] Neutralized ' + count + ' fixed/sticky elements');
        return window.devicePixelRatio || 1;
      },
    },
    (results) => {
      const dpr = results?.[0]?.result || 1;
      cb(dpr);
    }
  );
}

function restoreFixedElements(tabId, cb) {
  chrome.scripting.executeScript(
    {
      target: { tabId: tabId },
      func: () => {
        const modified = document.querySelectorAll('[data-cc-position-modified="true"]');
        modified.forEach((el: HTMLElement) => {
          const originalValue = el.dataset.ccOriginalPosition;
          const originalPriority = el.dataset.ccOriginalPositionPriority;
          if (originalValue) {
            el.style.setProperty('position', originalValue, originalPriority || '');
          } else {
            el.style.removeProperty('position');
          }
          delete el.dataset.ccOriginalPosition;
          delete el.dataset.ccOriginalPositionPriority;
          delete el.dataset.ccPositionModified;
        });
      },
    },
    cb
  );
}

// Shared helper injected into content scripts for finding scrollable containers.
// Must be duplicated in each executeScript call because each runs in an isolated context.
function findOutermostOverflowElementSource() {
  try {
    const elementsToCheck = [document.body];

    while (elementsToCheck.length > 0) {
      const currentElement = elementsToCheck.shift();

      const computedStyle = window.getComputedStyle(currentElement);
      const ov = computedStyle.overflow;
      const ovY = computedStyle.overflowY;
      if (
        ov === 'scroll' || ov === 'auto' ||
        ovY === 'scroll' || ovY === 'auto'
      ) {
        if (computedStyle.display !== 'none') {
          let hasVerticalScrollbar =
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

function captureFullPage(tabId, windowId, callback) {
  let images = [];
  let scrollData = [];
  let devicePixelRatio = 1;
  let attemptToScrollPastEnd = false;

  // Step 1: Scroll to top
  function scrollToTop(cb) {
    chrome.scripting.executeScript(
      {
        target: { tabId: tabId },
        func: () => {
          // @ts-ignore — findOutermostOverflowElementSource is duplicated here because
          // executeScript runs in an isolated content script context
          function findOutermostOverflowElement() {
            try {
              const elementsToCheck = [document.body];
              while (elementsToCheck.length > 0) {
                const currentElement = elementsToCheck.shift();
                const computedStyle = window.getComputedStyle(currentElement);
                const ov = computedStyle.overflow;
                const ovY = computedStyle.overflowY;
                if (ov === 'scroll' || ov === 'auto' || ovY === 'scroll' || ovY === 'auto') {
                  if (computedStyle.display !== 'none') {
                    let hasVerticalScrollbar = currentElement.scrollHeight > currentElement.clientHeight;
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

  // Step 2: Read current scroll metrics
  function getScrollMetrics(cb) {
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
                const ov = computedStyle.overflow;
                const ovY = computedStyle.overflowY;
                if (ov === 'scroll' || ov === 'auto' || ovY === 'scroll' || ovY === 'auto') {
                  if (computedStyle.display !== 'none') {
                    let hasVerticalScrollbar = currentElement.scrollHeight > currentElement.clientHeight;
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
      (results) => {
        if (chrome.runtime.lastError || !results?.[0]?.result) {
          console.error('Full-page screenshot: failed to read scroll metrics', chrome.runtime.lastError);
          restoreFixedElements(tabId, () => {});
          return;
        }
        cb(results[0].result);
      }
    );
  }

  // Step 3: Scroll down by one viewport height
  function scrollDown(windowHeight, scrollTop, cb) {
    chrome.scripting.executeScript(
      {
        target: { tabId: tabId },
        func: (windowHeight, scrollTop) => {
          function findOutermostOverflowElement() {
            try {
              const elementsToCheck = [document.body];
              while (elementsToCheck.length > 0) {
                const currentElement = elementsToCheck.shift();
                const computedStyle = window.getComputedStyle(currentElement);
                const ov = computedStyle.overflow;
                const ovY = computedStyle.overflowY;
                if (ov === 'scroll' || ov === 'auto' || ovY === 'scroll' || ovY === 'auto') {
                  if (computedStyle.display !== 'none') {
                    let hasVerticalScrollbar = currentElement.scrollHeight > currentElement.clientHeight;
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
            const newScrollPosition = scrollTop + outermostOverflow.clientHeight;
            outermostOverflow.scrollTo(0, newScrollPosition);
          } else {
            window.scrollBy(0, windowHeight);
          }
        },
        args: [windowHeight, scrollTop],
      },
      cb
    );
  }

  // Main loop: read metrics → capture → scroll → wait → repeat
  function scrollAndCapture() {
    if (executionStop) {
      restoreFixedElements(tabId, () => {});
      return;
    }

    // Read current scroll position
    getScrollMetrics(({ scrollHeight, scrollTop, windowHeight }) => {
      // Capture current viewport
      chrome.tabs.captureVisibleTab(
        windowId,
        { format: 'png' },
        (dataUrl) => {
          if (executionStop) {
            restoreFixedElements(tabId, () => {});
            return;
          }

          images.push(dataUrl);
          scrollData.push({ scrollTop, windowHeight, scrollHeight });

          if (attemptToScrollPastEnd) {
            callback(images, scrollData, devicePixelRatio);
            return;
          }

          if (scrollTop + windowHeight >= scrollHeight - 1) {
            attemptToScrollPastEnd = true;
          }

          // Scroll to next viewport
          scrollDown(windowHeight, scrollTop, () => {
            setTimeout(() => {
              if (attemptToScrollPastEnd) {
                callback(images, scrollData, devicePixelRatio);
              } else {
                scrollAndCapture();
              }
            }, 1000);
          });
        }
      );
    });
  }

  neutralizeFixedElements(tabId, (dpr) => {
    devicePixelRatio = dpr;
    scrollToTop(() => scrollAndCapture());
  });
}
