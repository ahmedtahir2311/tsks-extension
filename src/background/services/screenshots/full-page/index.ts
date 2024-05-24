import { capturingState } from '../../../../store/actions';
import store from '../../../../store/store';
import { startCountdown } from '../../delay';

let executionStop = false;

export const stopScreenshotExecutionFullPage = async (request, sender) => {
  executionStop = true;
};

export const captureFullPageScreenshot = async (request, sender) => {
  // Query for active tab
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const activeTab = tabs[0];
      // If the tab is already loaded, capture screenshot and send message

      executionStop = false;
      const delay = request.data.delay || 0;
      const type = request.data.type;
      startCountdown(activeTab, delay);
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
    }
  );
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
