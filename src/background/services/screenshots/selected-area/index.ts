import store from '../../../../store/store';
import { startCountdown } from '../../delay';

export const captureSelectedArea = async (request, sender) => {
  try {
    const initiatorTabId = store.getState().initiatorTabId;
    const tab = await chrome.tabs.get(initiatorTabId);
    const windowId = tab.windowId;

    const delay = request.data.delay || 0;
    const selectionDimensions = request?.data?.selectionDimensions;
    startCountdown(initiatorTabId, delay);
    setTimeout(() => {
      chrome.tabs
        .captureVisibleTab(windowId, {
          format: 'png',
        })
        .then((capturedUrl) => {
          chrome.scripting.executeScript({
            target: { tabId: initiatorTabId },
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
  } catch (err) {
    console.log('Tab not found');
    return;
  }
};

export const screenshotCropped = (request, sender) => {
  try {
    const initiatorTabId = store.getState().initiatorTabId;

    const croppedScreenshot = request?.data?.croppedImageUrl;

    const type = request.data.type;

    chrome.tabs.sendMessage(initiatorTabId, {
      action: 'captureScreenShot',
      data: { type: type, captureUrl: croppedScreenshot },
    });
  } catch (err) {
    console.log('Tab not found');
    return;
  }
};
