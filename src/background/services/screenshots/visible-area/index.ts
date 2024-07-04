import { startCountdown } from "../../delay";
import { setInitiatorTab } from "../../meta/meta.services";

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

export const captureScreenShot = async (request, sender) => {
  try {
    const initiatorTabId = await setInitiatorTab();
    const tab = await getCurrentTabDetails(initiatorTabId);
    if (!tab) return;
    const windowId = tab.windowId;
    const delay = request.data.delay || 0;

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

    store.dispatch(updateExtensionState("/"));

    setTimeout(async () => {
      const capturedUrl = await chrome.tabs.captureVisibleTab(windowId, {
        format: "png",
      });
      const deviceInfo = await getGeneralInfo(initiatorTabId);

      store.dispatch(
        captureScreenshot(capturedUrl, "visibleScreenshot", deviceInfo)
      );
    }, 500);

    return;
  } catch (err) {
    console.warn("Tab not found , so recording will not start");
    return;
  }
};
