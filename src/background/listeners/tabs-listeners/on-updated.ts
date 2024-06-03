/**
 *
 * Fired when a tab is updated.
 *
 */

import { updateExtensionState } from "../../../store/actions";
import store from "../../../store/store";
import {
  injectContentScript,
  shouldRecordDevTools,
} from "../../helper-functions";
import { startDevtoolsCapture } from "../../scripts";

export default async function (tabId, changeInfo, tab) {
  if (store.getState().recording.isRecording) {
    // todo: check would be made to see if instant replay is on and user has added the website in URL
    if (shouldRecordDevTools(tabId)) {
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
