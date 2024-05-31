/**
 *
 * Fired when a tab is updated.
 *
 */

import { updateExtensionState } from "../../../store/actions";
import store from "../../../store/store";
import { injectContentScript } from "../../helper-functions";
import { startDevtoolsCapture } from "../../scripts";

export default async function (tabId, changeInfo, tab) {
  if (store.getState().recording.isRecording) {
    // todo: check would be made to see if instant replay is on and user has added the website in URL
    if (
      store.getState().initiatorTabId === tabId && //this logic will prevent it from capturing the other tab actions in case the user refresh other page while recording current tab
      store.getState().recording.mode === "currentTab"
    ) {
      startDevtoolsCapture(tabId);
    } else if (store.getState().recording.mode === "fullScreen") {
      startDevtoolsCapture(tabId);
    }
  }
  if (
    changeInfo.status === "complete" &&
    tab.url &&
    !tab.url.startsWith("chrome://") &&
    !tab.url?.startsWith("https://chrome.google.com/webstore")
  ) {
    injectContentScript(tabId);
  }
}
