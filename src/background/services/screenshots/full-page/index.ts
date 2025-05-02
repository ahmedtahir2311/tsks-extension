import {
  captureScreenshot,
  setDelayAndType,
  setInitialState,
  updateExtensionState,
} from "../../../../store/actions";
import store from "../../../../store/store";
import {
  getCurrentTabDetails,
  getGeneralInfo,
} from "../../../helper-functions";
import { startCountdown } from "../../delay";
import { setInitiatorTab } from "../../meta/meta.services";

let executionStop = false;

export const stopScreenshotExecutionFullPage = async (request, sender) => {
  executionStop = true;
  store.dispatch(updateExtensionState("/"));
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
        type: "screenshot",
      })
    );

    if (delay > 0) {
      await startCountdown(initiatorTabId, delay);
    }

    store.dispatch(updateExtensionState("capturing"));

    setTimeout(async () => {
      captureFullPage(initiatorTabId, windowId, (images) => {
        chrome.scripting.executeScript({
          target: { tabId: initiatorTabId },
          func: (images = []) => {
            const loadImage = (url) => {
              return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = "Anonymous"; // This might be necessary for loading images from different origins
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = url;
              });
            };

            // Load all images
            const imageLoadPromises = images.map(loadImage);

            Promise.all(imageLoadPromises)
              .then((images) => {
                // Create a canvas
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");

                // Calculate the total height and maximum width of all images
                let totalHeight = 0;
                let maxWidth = 0;

                images.forEach((img: any) => {
                  totalHeight += img?.height;
                  maxWidth = Math.max(maxWidth, img?.width);
                });

                // Set canvas size
                canvas.width = maxWidth;
                canvas.height = totalHeight;

                // Draw images on the canvas
                let cumulativeHeight = 0;
                images.forEach((img: any) => {
                  ctx.drawImage(
                    img,
                    0,
                    cumulativeHeight,
                    img.width,
                    img.height
                  );
                  cumulativeHeight += img.height;
                });

                // Convert canvas to a data URL
                const mergedImageDataUrl = canvas.toDataURL("image/png");

                // Send the merged image data URL to the background script
                chrome.runtime?.id && chrome.runtime.sendMessage({
                  type: "FULL_PAGE_SCREENSHOT_READY",
                  dataUrl: mergedImageDataUrl,
                });
              })
              .catch((error) => {
                console.error("Failed to load images:", error);
              });
          },
          args: [images || []],
        });

        chrome.runtime.onMessage.addListener(async (message) => {
          if (message.type === "FULL_PAGE_SCREENSHOT_READY") {
            const deviceInfo = await getGeneralInfo(initiatorTabId);

            store.dispatch(
              captureScreenshot(
                message.dataUrl,
                "fullPageScreenshot",
                deviceInfo
              )
            );
          }
        });
      });
    }, 500);
  } catch (err) {
    console.warn("Tab not found , so recording will not start");
    return;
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
  }

  scrollToTop(() => scrollAndCapture());
}
