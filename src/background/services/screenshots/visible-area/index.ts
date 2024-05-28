import { startCountdown } from "../../delay";
import { setInitiatorTab } from "../../meta/meta.services";

import {
  captureScreenshot,
  updateExtensionState,
} from "../../../../store/actions";
import store from "../../../../store/store";

export const captureScreenShot = async (request, sender) => {
  try {
    const initiatorTabId = await setInitiatorTab();
    const tab = await chrome.tabs.get(initiatorTabId);
    const windowId = tab.windowId;
    const delay = request.data.delay || 0;

    //store delay and type in redux

    if (delay > 0) {
      await startCountdown(initiatorTabId, delay);
    }

    store.dispatch(updateExtensionState("/"));

    setTimeout(async () => {
      const capturedUrl = await chrome.tabs.captureVisibleTab(windowId, {
        format: "png",
      });

      store.dispatch(captureScreenshot(capturedUrl, "visibleScreenshot"));
    }, 500);

    return;
  } catch (err) {
    console.log("Tab not found");
    return;
  }
};
