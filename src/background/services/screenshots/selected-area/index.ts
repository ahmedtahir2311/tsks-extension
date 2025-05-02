import {
  captureScreenshot,
  setDelayAndType,
  updateExtensionState,
} from "../../../../store/actions";
import store from "../../../../store/store";
import {
  getCurrentTabDetails,
  getGeneralInfo,
} from "../../../helper-functions";
import { startCountdown } from "../../delay";
import { setInitiatorTab } from "../../meta/meta.services";

export const startSelection = async (request, sender) => {
  const initiatorTabId = await setInitiatorTab();
  const delay = request.data.delay || 0;

  //store delay and type in redux
  store.dispatch(
    setDelayAndType({
      value: delay,
      type: "screenshot",
    })
  );
  store.dispatch(updateExtensionState("selecting"));
  return;
};

export const captureSelectedArea = async (request, sender) => {
  try {
    const initiatorTabId = store.getState().initiatorTabId;
    const tab = await getCurrentTabDetails(initiatorTabId);
    if (!tab) return;
    const windowId = tab.windowId;

    const delay = store.getState().delay.value || request.data.delay || 0;
    const selectionDimensions = request?.data?.selectionDimensions;

    if (delay > 0) {
      await startCountdown(initiatorTabId, delay, selectionDimensions);
    }
    store.dispatch(updateExtensionState("/"));

    setTimeout(() => {
      chrome.tabs
        .captureVisibleTab(windowId, {
          format: "png",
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
                chrome.runtime?.id && chrome.runtime.sendMessage({
                  action: "screenshotCropped",
                  data: {
                    croppedImageUrl: croppedImageUrl,
                  },
                });
              };
            },
          });
        });
    }, 0.5 * 1000 || 300); // delay should not be added here because it is causing double delay
  } catch (err) {
    console.warn("Tab not found , so recording will not start");
    return;
  }
};

export const screenshotCropped = async (request, sender) => {
  try {
    const initiatorTabId = store.getState().initiatorTabId;

    const croppedScreenshot = request?.data?.croppedImageUrl;

    const deviceInfo = await getGeneralInfo(initiatorTabId);

    store.dispatch(
      captureScreenshot(croppedScreenshot, "selectedAreaScreenshot", deviceInfo)
    );
  } catch (err) {
    console.warn("Tab not found , so recording will not start");
    return;
  }
};
