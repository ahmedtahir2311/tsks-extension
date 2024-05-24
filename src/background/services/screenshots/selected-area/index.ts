import { capturingState } from '../../../../store/actions';
import store from '../../../../store/store';
import { startCountdown } from '../../delay';

let executionStop = false;

export const captureSelectedArea = (request, sender) => {
  // Query for active tab
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const activeTab = tabs[0];
      // If the tab is already loaded, capture screenshot and send message

      executionStop = false;
      const delay = request.data.delay || 0;
      const selectionDimensions = request?.data?.selectionDimensions;
      startCountdown(activeTab, delay);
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
                    action: 'screenshotCropped',
                    data: {
                      croppedImageUrl: croppedImageUrl,
                    },
                  });
                };
              },
            });
          });
      }, (delay + 0.5) * 1000 || 300);
    }
  );
};

export const screenshotCropped = (request, sender) => {
  // Query for active tab
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const activeTab = tabs[0];
      // If the tab is already loaded, capture screenshot and send message

      const croppedScreenshot = request?.data?.croppedImageUrl;

      executionStop = false;
      const type = request.data.type;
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
    }
  );
};
